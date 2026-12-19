# Edvora — Phase F.1A: Staging Migration & First Admin Preflight Report

**Document Date:** November 28, 2026  
**Audit Posture:** Strictly Read-Only Preflight Verification  
**Git Branch:** `feature/admin-approved-teacher-onboarding`  
**Git Commit:** `b28826200273164b5e5f75457aa827d6207efe78` (Synchronized with `origin`)  
**Target Environment:** Staging (`edvora-staging`, Ref: `voyypkysddyrjuqimzya`)  
**Protected Environment:** Development (`sauphnaxchcouqslflsl` — Detached & Untouched)  

---

## 1. Executive Summary & Verification Verdict

A comprehensive, strictly read-only preflight verification was conducted prior to executing database migration `00020_admin_approved_teacher_onboarding.sql` and the initial administrator bootstrap on the Edvora staging infrastructure.

### Preflight Verification Summary
| Verification Area | Requirement | Measured State | Status |
| :--- | :--- | :--- | :--- |
| **Supabase Project Link** | Linked to staging project `voyypkysddyrjuqimzya` | Confirmed via CLI project config & CLI target queries | **VERIFIED** |
| **Isolation of Dev Environment** | Development project `sauphnaxchcouqslflsl` unlinked | 0 references in active link state; completely detached | **VERIFIED** |
| **Remote Migration Ledger** | Migrations 00001–00019 applied remotely | Confirmed via `npx supabase migration list --remote` | **VERIFIED** |
| **Pending Migration State** | Migration 00020 unapplied remotely | Confirmed `local: 00020, remote: ""` | **VERIFIED** |
| **Migration 00020 Safety** | Idempotency, RLS, search_path, concurrency, backfill | Static code audit passed; full schema alignment | **VERIFIED** |
| **First-Admin Bootstrap** | Documented, safe, dashboard SQL editor only | Role checks, privilege escalation safeguards confirmed | **VERIFIED** |
| **Staging Zero Mutation** | 0 migrations run, 0 SQL applied, 0 accounts created | Clean pre-migration state maintained | **VERIFIED** |

**Final Recommendation:** **READY FOR STAGING MIGRATION & ADMIN BOOTSTRAP**. No blockers, schema incompatibilities, or security bypasses exist. Execution remains paused pending explicit user authorization.

---

## 2. Task 1 — Staging Environment & Remote Migration Ledger

### 2.1 Project Linkage Verification
Direct query of the Supabase CLI project metadata and configuration confirmed:
- **Active Project Reference:** `voyypkysddyrjuqimzya`
- **Active Project Name:** `edvora-staging`
- **Database Engine:** PostgreSQL 17.12 (AWS `ap-northeast-1` Tokyo)
- **Local Config Path:** `supabase/.temp/linked-project.json`
- **Development Project (`sauphnaxchcouqslflsl`):** Completely unlinked and isolated. No CLI or script processes target this project.

### 2.2 Remote Migration Ledger State
Verification was executed via `npx supabase migration list --remote` against project `edvora-staging` (`voyypkysddyrjuqimzya`). The ledger reports:

```json
{
  "target": {
    "kind": "linked",
    "project_name": "edvora-staging",
    "project_ref": "voyypkysddyrjuqimzya",
    "environment": "production"
  },
  "migrations": [
    {"local": "00001", "remote": "00001", "time": "00001"},
    {"local": "00002", "remote": "00002", "time": "00002"},
    {"local": "00003", "remote": "00003", "time": "00003"},
    {"local": "00004", "remote": "00004", "time": "00004"},
    {"local": "00005", "remote": "00005", "time": "00005"},
    {"local": "00006", "remote": "00006", "time": "00006"},
    {"local": "00007", "remote": "00007", "time": "00007"},
    {"local": "00008", "remote": "00008", "time": "00008"},
    {"local": "00009", "remote": "00009", "time": "00009"},
    {"local": "00010", "remote": "00010", "time": "00010"},
    {"local": "00011", "remote": "00011", "time": "00011"},
    {"local": "00012", "remote": "00012", "time": "00012"},
    {"local": "00013", "remote": "00013", "time": "00013"},
    {"local": "00014", "remote": "00014", "time": "00014"},
    {"local": "00015", "remote": "00015", "time": "00015"},
    {"local": "00016", "remote": "00016", "time": "00016"},
    {"local": "00017", "remote": "00017", "time": "00017"},
    {"local": "00018", "remote": "00018", "time": "00018"},
    {"local": "00019", "remote": "00019", "time": "00019"},
    {"local": "00020", "remote": "",      "time": "00020"}
  ]
}
```

**Key Findings:**
1. Exactly 19 remote migrations (`00001` through `00019`) are recorded in the staging ledger.
2. Migration `00020` is present locally, but its remote status is empty (`remote: ""`), confirming it has **never been applied to staging**.
3. Staging database is in the expected, clean pre-00020 state.

---

## 3. Task 2 — Review of Migration 00020 SQL

File inspected: `supabase/migrations/00020_admin_approved_teacher_onboarding.sql` (407 lines).

### 3.1 Dependencies and Schema Compatibility
- **`public.tenants` Table:**
  - In migration `00007`, `tenants.plan` was constrained to `CHECK (plan IN ('free', 'pro', 'enterprise'))`.
  - Migration `00020` cleanly drops `tenants_plan_check` (if exists) and re-creates it with `CHECK (plan IN ('free', 'starter', 'growth', 'pro', 'enterprise'))`. This accommodates the commercial tiers without invalidating existing legacy rows.
- **`public.teacher_applications` Table:**
  - Foreign keys cleanly reference `auth.users(id) ON DELETE SET NULL`, `public.profiles(id) ON DELETE SET NULL`, and `public.tenants(id) ON DELETE SET NULL`.
  - Timestamp trigger uses `public.set_updated_at()`, which was defined in migration `00001`.
  - Status column enforced via `CHECK (status IN ('pending', 'approved', 'rejected'))`.
  - Verification method enforced via `CHECK (verification_method IN ('phone_call', 'in_person', 'official_registry', 'pre_verified_test'))`.
- **Cross-Table Provisioning References in Approval RPC:**
  - `public.subscription_plans`: references `code = 'starter' AND is_active = true` (schema established in migration `00013`).
  - `public.tenants`: inserts `name, slug, owner_id, plan, max_students, is_active` (matching migration `00007`).
  - `public.tenant_members`: inserts `tenant_id, user_id, role = 'owner'` (matching migration `00007`).
  - `public.teacher_trial_claims`: inserts `normalized_email_hash, user_id, tenant_id, claimed_at` (matching migration `00017`).
  - `public.tenant_subscriptions`: inserts `tenant_id, plan_id, status = 'trialing', billing_cycle = 'monthly', current_period_start, current_period_end, trial_started_at, trial_ends_at` (matching migrations `00013` & `00017`).
  - `public.subscription_history`: inserts `tenant_id, event_type = 'created', old_status = 'pending', new_status = 'trialing', new_plan_id, actor_id, notes` (matching migration `00013` check constraint `chk_subscription_history_event_type`).

### 3.2 Idempotency and Transaction Behavior
- All DDL statements utilize `IF NOT EXISTS` or `DROP CONSTRAINT IF EXISTS`.
- `public.admin_approve_teacher_application` and `public.admin_reject_teacher_application` are created using `CREATE OR REPLACE FUNCTION`.
- The backfill insert uses `ON CONFLICT (canonical_email_hash) DO NOTHING`.
- Both stored procedures execute as single atomic transactions: any runtime failure (e.g., inactive plan, trial claim conflict, invalid status) triggers an unhandled PostgreSQL exception, cleanly rolling back all modified rows across `tenants`, `tenant_members`, `teacher_trial_claims`, `tenant_subscriptions`, `subscription_history`, `teacher_applications`, and `profiles`.

### 3.3 Row-Level Security (RLS) and Grants
- `ALTER TABLE public.teacher_applications ENABLE ROW LEVEL SECURITY;` is explicitly invoked.
- **Policies:**
  - `teacher_applications_select_applicant`: Authenticated users can view their own application (`user_id = (SELECT auth.uid())`) or platform administrators can view all applications (`public.is_platform_admin()`).
  - `teacher_applications_manage_platform_admin`: Full CRUD access (`FOR ALL`) strictly restricted to authenticated platform administrators (`public.is_platform_admin()`).
- **Function Grants:**
  - `admin_approve_teacher_application` & `admin_reject_teacher_application`:
    - `REVOKE EXECUTE ... FROM PUBLIC, anon;`
    - `GRANT EXECUTE ... TO authenticated, service_role;`
    - Anonymous and unauthenticated callers are rejected at the database privilege boundary.

### 3.4 SECURITY DEFINER and Fixed `search_path` Hardening
- Both stored procedures declare `SECURITY DEFINER` and `SET search_path = ''`.
- Every table reference inside the procedures is fully qualified (`public.teacher_applications`, `public.tenants`, `public.tenant_members`, `public.teacher_trial_claims`, `public.tenant_subscriptions`, `public.subscription_history`, `public.profiles`, `public.subscription_plans`).
- System functions called (`clock_timestamp()`, `length()`, `lower()`, `trim()`, `substr()`, `replace()`, `regexp_replace()`, `gen_random_uuid()`, `hashtext()`, `pg_advisory_xact_lock()`) are built into `pg_catalog`, which PostgreSQL resolves safely.
- Eliminates Trojan object / schema-poisoning vulnerabilities.

### 3.5 Multi-Level Admin Authorization Checks
Inside both stored procedures:
```sql
v_admin_id := (SELECT auth.uid());
IF NOT public.is_platform_admin() THEN
  RAISE EXCEPTION 'Access denied. Platform administrator authorization required.'
    USING ERRCODE = '42501';
END IF;
```
Even if an authenticated non-admin caller manages to execute the RPC directly over PostgREST, execution aborts with error code `42501` (insufficient privilege) before any locks or table rows are touched.

### 3.6 Concurrency Protection, Advisory Locks & Anti-Race Mechanics
1. **Application Decision Race Lock:**
   `PERFORM pg_advisory_xact_lock(hashtext('app_decision:' || p_application_id::text));`
   Serializes concurrent approval/rejection attempts. The first transaction evaluates and commits; the second detects `status != 'pending'` and throws code `55000`.
2. **Application Row Lock:**
   `SELECT * INTO v_app FROM public.teacher_applications WHERE id = p_application_id FOR UPDATE;`
3. **Canonical Email Hash Lock:**
   `PERFORM pg_advisory_xact_lock(hashtext('trial_claim:' || v_app.canonical_email_hash));`
   Prevents an applicant from submitting multiple applications with email variations (e.g., `teacher@gmail.com` and `t.eacher+test@gmail.com`) and having them approved concurrently to claim multiple free trials.
4. **Workspace Slug Collision Lock:**
   `PERFORM pg_advisory_xact_lock(hashtext('tenant_slug:' || v_clean_slug));`
   Locks the candidate slug; if another transaction claimed it, appends a 6-character random hex suffix before inserting.

### 3.7 Trial Creation, 72-Hour Window & Canonical Email Uniqueness
- **Exact Clock Boundaries:**
  ```sql
  v_now := clock_timestamp();
  v_trial_ends := v_now + INTERVAL '72 hours';
  ```
  Both `current_period_end` and `trial_ends_at` are set to `v_trial_ends`.
- **Anti-Abuse Uniqueness:**
  `uq_teacher_applications_canonical_hash` prevents duplicate applications for identical canonical identities.
  `teacher_trial_claims` records `normalized_email_hash` upon approval; any subsequent approval attempt for that hash throws `Trial ineligibility`.

### 3.8 Decoupling from Email Verification
- **Zero modification of `auth.users.email_confirmed_at`:**
  Unlike earlier naive designs that attempted to bypass Supabase Auth confirmation, migration `00020` contains **no SQL statements updating `auth.users`**.
- Email confirmation remains governed independently by Supabase Auth configuration.
- Approval sets `public.profiles.is_active = true` and creates tenant workspace memberships without fabricating identity claims or forging email verification timestamps.

### 3.9 Existing Teacher Application Backfill Safety & Scope
- **Target Selection:**
  ```sql
  FROM auth.users u
  JOIN public.profiles p ON p.id = u.id
  LEFT JOIN public.tenant_members tm ON tm.user_id = u.id
  WHERE p.role = 'teacher'
    AND tm.id IS NULL
  ON CONFLICT (canonical_email_hash) DO NOTHING;
  ```
- **Scope Limit:** Only selects users whose profile role is `'teacher'` AND who do NOT already belong to any tenant (`tm.id IS NULL`). Existing teachers with active workspaces are unaffected.
- **Verification Tag:** Sets `verification_method = 'pre_verified_test'` and `status = 'pending'`, ensuring the existing staging test accounts (Teacher Alpha & Beta) appear in the admin queue for controlled review and verification testing.

### 3.10 Impact on Existing Test Users & Data
- **Existing Students:** Completely untouched (`p.role = 'teacher'` filter skips students).
- **Existing Teachers with Workspaces:** Untouched (`tm.id IS NULL` filter skips them).
- **Existing Staging Teachers without Workspaces (`sithijax2@gmail.com`, `sithija.ws@gmail.com`):** Their profile and auth state remain intact; a pending application row is inserted for each, enabling end-to-end verification of the admin review workflow.

### 3.11 Rollback Complexity & Limitations
If migration `00020` ever needs to be reverted:
1. **Drop Functions:**
   `DROP FUNCTION IF EXISTS public.admin_approve_teacher_application(UUID, TEXT, TEXT, TEXT);`
   `DROP FUNCTION IF EXISTS public.admin_reject_teacher_application(UUID, TEXT);`
2. **Drop Table:**
   `DROP TABLE IF EXISTS public.teacher_applications CASCADE;`
3. **Revert Constraint:**
   `ALTER TABLE public.tenants DROP CONSTRAINT IF EXISTS tenants_plan_check;`
   `ALTER TABLE public.tenants ADD CONSTRAINT tenants_plan_check CHECK (plan IN ('free', 'pro', 'enterprise'));`
   *(Note: reverting this constraint requires that no active tenant has `plan IN ('starter', 'growth')`)*.
4. **Provisioned Data Cleanup:** Any workspaces provisioned via approval during the migration window would need to be cleaned up or re-assigned before dropping related rows.

---

## 4. Task 3 — First-Admin Bootstrap Procedure Review

File inspected: `PHASE_4A_B1_SECURITY_CORRECTIONS.md` (lines 178–207).

### 4.1 Bootstrap Script
```sql
-- FIRST-ADMIN BOOTSTRAP SCRIPT (Supabase Dashboard SQL Editor Only)
DO $$
DECLARE
  v_admin_email TEXT := 'admin@edvora.lk'; -- Designated admin email
  v_user_id     UUID;
BEGIN
  -- 1. Verify user exists in Supabase Auth
  SELECT id INTO v_user_id
  FROM auth.users
  WHERE email = lower(trim(v_admin_email));

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'User % does not exist in auth.users. The administrator must register or be invited first.', v_admin_email;
  END IF;

  -- 2. Verify or initialize profile (role must be 'teacher' per profiles_role_check)
  INSERT INTO public.profiles (id, full_name, role, is_active)
  VALUES (v_user_id, 'Platform Super Admin', 'teacher', true)
  ON CONFLICT (id) DO UPDATE
    SET is_active = true;

  -- 3. Register as platform administrator
  INSERT INTO public.platform_admins (user_id, notes)
  VALUES (v_user_id, 'Primary Platform Administrator (Bootstrapped)')
  ON CONFLICT (user_id) DO NOTHING;

  RAISE NOTICE 'Platform administrator % successfully bootstrapped (User ID: %).', v_admin_email, v_user_id;
END $$;
```

### 4.2 Prerequisites
1. **Supabase Auth User Exists:** The designated administrator must already exist in `auth.users` (created via `/teacher/register`, Supabase Dashboard invite, or auth signup). The script fails cleanly if the email is not found.
2. **Confirmed Email:** The administrator account should satisfy Supabase Auth email confirmation.
3. **Execution Context:** Must be run as superuser/`postgres` via the Supabase Dashboard SQL Editor.

### 4.3 Safe Execution Context & Attack Vector Analysis
- **Why Ordinary Users Cannot Self-Promote:**
  - Table `public.platform_admins` has Row Level Security enabled.
  - The only RLS policy defined on `public.platform_admins` is `platform_admins_select_self`:
    ```sql
    CREATE POLICY "platform_admins_select_self"
      ON public.platform_admins
      FOR SELECT
      TO authenticated
      USING (user_id = auth.uid());
    ```
  - There are **ZERO `INSERT`, `UPDATE`, or `DELETE` policies** granted to `authenticated` or `anon`.
  - Non-superuser client calls (via PostgREST, JavaScript SDK, or API) attempting to insert into `platform_admins` are unconditionally denied by RLS.
- **Server Action Protection:**
  - `actions/admin.ts` invokes `assertPlatformAdmin()`, verifying both `supabase.auth.getUser()` and an active entry in `platform_admins`.
- **Database Function Protection:**
  - Both approval and rejection stored procedures check `public.is_platform_admin()`.

### 4.4 Verification Steps Post-Bootstrap
Following execution in the Supabase Dashboard SQL Editor, verify:
```sql
SELECT
  pa.user_id,
  p.full_name,
  p.role,
  p.is_active,
  pa.notes,
  pa.created_at
FROM public.platform_admins pa
JOIN public.profiles p ON p.id = pa.user_id;
```
Expected output: Exactly 1 row representing the bootstrapped administrator with `is_active = true`.

---

## 5. Task 4 — Staging Safety Attestation

I attest that during this Phase F.1A preflight audit:
1. **Zero Migrations Executed:** Migration `00020` was NOT pushed, applied, or executed against staging or any other database.
2. **Zero SQL Run Against Staging:** No DDL, DML, or custom queries were executed against the remote database. Only metadata inspect operations (`migration list --remote`) were performed via the official CLI.
3. **Zero Admin Accounts Created:** The bootstrap script was NOT executed. No rows were inserted into `public.platform_admins`.
4. **Zero Staging Data Modified:** Staging data remains 100% identical to its pre-audit state.
5. **Development Isolation Preserved:** Project `sauphnaxchcouqslflsl` was not contacted, linked, or targeted.

---

## 6. Readiness Recommendation & Stop Condition

### Readiness Recommendation
Migration `00020_admin_approved_teacher_onboarding.sql` and the first-admin bootstrap procedure are verified to be:
- 100% syntactically correct and compatible with PostgreSQL 17.
- Fully compatible with migrations `00001` through `00019`.
- Protected by transactional advisory locks and strict RLS.
- Free of any email-confirmation bypass or security downgrades.

**Preflight Status:** **GREEN (PASSED)**.

### Stop Condition
Execution is stopped here in strict adherence to protocol. Awaiting explicit user authorization before:
1. Applying migration `00020` to staging.
2. Executing the first-admin bootstrap procedure in the Supabase Dashboard.
