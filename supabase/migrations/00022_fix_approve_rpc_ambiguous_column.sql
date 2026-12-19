-- ============================================================================
-- Migration: 00022_fix_approve_rpc_ambiguous_column.sql
-- Description: Fix PL/pgSQL OUT parameter vs table column ambiguity
--              ("column reference tenant_id is ambiguous", SQLSTATE 42702)
--              in public.admin_approve_teacher_application().
-- ============================================================================

CREATE OR REPLACE FUNCTION public.admin_approve_teacher_application(
  p_application_id    UUID,
  p_verification_mode TEXT,
  p_verified_phone    TEXT,
  p_review_notes      TEXT DEFAULT NULL
)
RETURNS TABLE (
  tenant_id           UUID,
  workspace_name      TEXT,
  workspace_slug      TEXT,
  trial_started_at    TIMESTAMPTZ,
  trial_ends_at       TIMESTAMPTZ
)
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = ''
AS $$
#variable_conflict use_column
DECLARE
  v_admin_id               UUID;
  v_app                    RECORD;
  v_clean_slug             TEXT;
  v_tenant_id              UUID;
  v_starter_plan           RECORD;
  v_now                    TIMESTAMPTZ;
  v_trial_ends             TIMESTAMPTZ;
  v_existing_claim_tenant  UUID;
BEGIN
  -- 1. Authorization: Caller MUST be a verified platform administrator
  v_admin_id := (SELECT auth.uid());
  IF NOT public.is_platform_admin() THEN
    RAISE EXCEPTION 'Access denied. Platform administrator authorization required.'
      USING ERRCODE = '42501';
  END IF;

  -- 2. Concurrency Lock: Lock on Application ID
  PERFORM pg_advisory_xact_lock(hashtext('app_decision:' || p_application_id::text));

  -- 3. Lock & Fetch Application
  SELECT * INTO v_app
  FROM public.teacher_applications AS ta
  WHERE ta.id = p_application_id
  FOR UPDATE;

  IF v_app.id IS NULL THEN
    RAISE EXCEPTION 'Teacher application % not found.', p_application_id USING ERRCODE = 'P0002';
  END IF;

  IF v_app.status != 'pending' THEN
    RAISE EXCEPTION 'Cannot approve application: Current status is "%".', v_app.status
      USING ERRCODE = '55000';
  END IF;

  IF v_app.user_id IS NULL THEN
    RAISE EXCEPTION 'Application is not associated with an auth user account.'
      USING ERRCODE = 'P0002';
  END IF;

  -- 4. Concurrency Lock on Canonical Hash (Defeats multi-alias claim races)
  PERFORM pg_advisory_xact_lock(hashtext('trial_claim:' || v_app.canonical_email_hash));

  -- 5. Strict Trial Eligibility Check (table-qualified to avoid OUT param collision)
  SELECT ttc.tenant_id INTO v_existing_claim_tenant
  FROM public.teacher_trial_claims AS ttc
  WHERE ttc.normalized_email_hash = v_app.canonical_email_hash;

  IF v_existing_claim_tenant IS NOT NULL THEN
    RAISE EXCEPTION 'Trial ineligibility: Identity % has already claimed an introductory 72-hour trial in workspace %. Commercial subscription required.',
      v_app.canonical_email_hash, v_existing_claim_tenant
      USING ERRCODE = '55000';
  END IF;

  -- 6. Validate Starter Subscription Plan from Catalog
  SELECT sp.id, sp.max_students INTO v_starter_plan
  FROM public.subscription_plans AS sp
  WHERE sp.code = 'starter' AND sp.is_active = true;

  IF v_starter_plan.id IS NULL THEN
    RAISE EXCEPTION 'Starter subscription plan is missing or inactive in catalog.'
      USING ERRCODE = '55000';
  END IF;

  -- 7. Sanitize & Ensure Slug Conforms to chk_tenants_slug_format (3–40 alphanumeric/hyphens)
  v_clean_slug := lower(trim(v_app.workspace_slug));
  v_clean_slug := regexp_replace(v_clean_slug, '[^a-z0-9-]+', '', 'g');
  v_clean_slug := regexp_replace(v_clean_slug, '^-+|-+$', '', 'g');
  IF length(v_clean_slug) < 3 THEN
    v_clean_slug := 'academy-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);
  ELSIF length(v_clean_slug) > 35 THEN
    v_clean_slug := substr(v_clean_slug, 1, 35);
  END IF;

  -- Collision handling: lock slug namespace and append hash if collision detected
  PERFORM pg_advisory_xact_lock(hashtext('tenant_slug:' || v_clean_slug));
  IF EXISTS (SELECT 1 FROM public.tenants AS t WHERE t.slug = v_clean_slug) THEN
    v_clean_slug := substr(v_clean_slug, 1, 28) || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6);
  END IF;

  -- 8. Clock Boundaries for 72-Hour Introductory Free Trial
  v_now := clock_timestamp();
  v_trial_ends := v_now + INTERVAL '72 hours';

  -- 9. Create Tenant Workspace (Strictly matching 00007 schema: owner_id, plan, max_students)
  INSERT INTO public.tenants (
    name,
    slug,
    owner_id,
    plan,
    max_students,
    is_active,
    created_at,
    updated_at
  ) VALUES (
    trim(v_app.institute_name),
    v_clean_slug,
    v_app.user_id,
    'starter',
    COALESCE(v_starter_plan.max_students, 30),
    true,
    v_now,
    v_now
  )
  RETURNING id INTO v_tenant_id;

  -- 10. Assign Owner Membership (00007 schema)
  INSERT INTO public.tenant_members (
    tenant_id,
    user_id,
    role,
    created_at,
    updated_at
  ) VALUES (
    v_tenant_id,
    v_app.user_id,
    'owner',
    v_now,
    v_now
  );

  -- 11. Record Introductory Trial Claim (00017 schema)
  INSERT INTO public.teacher_trial_claims (
    normalized_email_hash,
    user_id,
    tenant_id,
    claimed_at
  ) VALUES (
    v_app.canonical_email_hash,
    v_app.user_id,
    v_tenant_id,
    v_now
  );

  -- 12. Initialize Tenant Subscription with 72-Hour Free Trial (00013 + 00017 schema)
  INSERT INTO public.tenant_subscriptions (
    tenant_id,
    plan_id,
    status,
    billing_cycle,
    current_period_start,
    current_period_end,
    trial_started_at,
    trial_ends_at,
    created_at,
    updated_at
  ) VALUES (
    v_tenant_id,
    v_starter_plan.id,
    'trialing',
    'monthly',
    v_now,
    v_trial_ends,
    v_now,
    v_trial_ends,
    v_now,
    v_now
  );

  -- 13. Audit in Subscription History (00013 schema: event_type = 'created')
  INSERT INTO public.subscription_history (
    tenant_id,
    event_type,
    old_status,
    new_status,
    new_plan_id,
    actor_id,
    notes,
    created_at
  ) VALUES (
    v_tenant_id,
    'created',
    'pending',
    'trialing',
    v_starter_plan.id,
    v_admin_id,
    'Workspace provisioned atomically with 72-hour trial via admin approval',
    v_now
  );

  -- 14. Update Application Record
  UPDATE public.teacher_applications AS ta
  SET status = 'approved',
      tenant_id = v_tenant_id,
      reviewed_by = v_admin_id,
      reviewed_at = v_now,
      verification_method = p_verification_mode,
      verified_phone = p_verified_phone,
      review_notes = p_review_notes,
      updated_at = v_now
  WHERE ta.id = p_application_id;

  -- 15. Ensure Applicant Profile is Active
  UPDATE public.profiles AS p
  SET is_active = true
  WHERE p.id = v_app.user_id;

  RETURN QUERY
  SELECT
    v_tenant_id,
    trim(v_app.institute_name),
    v_clean_slug,
    v_now,
    v_trial_ends;
END;
$$;

ALTER FUNCTION public.admin_approve_teacher_application(UUID, TEXT, TEXT, TEXT) OWNER TO postgres;
REVOKE EXECUTE ON FUNCTION public.admin_approve_teacher_application(UUID, TEXT, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_approve_teacher_application(UUID, TEXT, TEXT, TEXT) TO authenticated, service_role;
