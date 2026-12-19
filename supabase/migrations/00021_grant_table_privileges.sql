-- ============================================================================
-- Migration: 00021_grant_table_privileges.sql
-- Description: Restore explicit PostgreSQL table privileges on SaaS tables
--              introduced in migrations 00013, 00016, 00017, and 00020.
--              RLS policies remain the authoritative row-level boundary.
-- ============================================================================

-- 1. Platform Admins (00013)
-- Authenticated users may only read their own record via RLS ("platform_admins_select_self").
-- Write operations remain strictly forbidden for anon/authenticated.
REVOKE ALL ON TABLE public.platform_admins FROM PUBLIC, anon;
GRANT SELECT ON TABLE public.platform_admins TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.platform_admins TO service_role;

-- 2. Subscription Plans (00013)
REVOKE ALL ON TABLE public.subscription_plans FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.subscription_plans TO authenticated, service_role;

-- 3. Tenant Subscriptions (00013)
REVOKE ALL ON TABLE public.tenant_subscriptions FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.tenant_subscriptions TO authenticated, service_role;

-- 4. Subscription Payments (00013)
REVOKE ALL ON TABLE public.subscription_payments FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE ON TABLE public.subscription_payments TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.subscription_payments TO service_role;

-- 5. Subscription History Audit Log (00013)
-- Audit log is read-only for authenticated users; inserts come from server/RPCs.
REVOKE ALL ON TABLE public.subscription_history FROM PUBLIC, anon;
GRANT SELECT ON TABLE public.subscription_history TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.subscription_history TO service_role;

-- 6. Auth Rate Limits (00016)
-- Completely shielded from public, anon, and authenticated callers.
REVOKE ALL ON TABLE public.auth_rate_limits FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.auth_rate_limits TO service_role;

-- 7. Teacher Trial Claims (00017)
REVOKE ALL ON TABLE public.teacher_trial_claims FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.teacher_trial_claims TO authenticated, service_role;

-- 8. Teacher Applications (00020)
REVOKE ALL ON TABLE public.teacher_applications FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.teacher_applications TO authenticated, service_role;
