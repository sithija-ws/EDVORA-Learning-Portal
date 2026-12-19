# Edvora — Phase F.1B.3: Staging Migration Execution & Verification Report

**Document Date:** November 28, 2026  
**Target Environment:** Staging (`edvora-staging`, Ref: `voyypkysddyrjuqimzya`)  
**Protected Environment:** Development (`sauphnaxchcouqslflsl` — Detached & Untouched)  
**Target Migration:** `supabase/migrations/00020_admin_approved_teacher_onboarding.sql`  
**Execution Status:** **SUCCESSFULLY APPLIED AND VERIFIED**

---

## 1. Executive Summary

Following explicit user authorization, the minimal PostgreSQL function resolution correction was applied to line 388 of migration `00020_admin_approved_teacher_onboarding.sql`. Pre-execution dry-runs confirmed project isolation and single-migration queuing. Migration `00020` was then pushed to `edvora-staging` (`voyypkysddyrjuqimzya`).

Live database verification queries confirmed:
- Migration `00020` is recorded as applied remotely (ledger now spans `00001` through `00020`).
- `public.teacher_applications` exists with expected schema, constraints, indexes, and triggers.
- Updated `tenants_plan_check` constraint actively accepts commercial tiers (`starter`, `growth`, `pro`) and legacy tiers (`free`, `enterprise`), rejecting invalid values.
- Privileged RPCs `admin_approve_teacher_application` and `admin_reject_teacher_application` are active, `SECURITY DEFINER`, with empty fixed `search_path`, and strictly enforce `public.is_platform_admin()`.
- Unprivileged and anonymous executions are rejected at the function privilege boundary (`SQLSTATE 42501`).
- The two pre-existing staging test teacher accounts (`sithijax2@gmail.com` and `sithija.ws@gmail.com`) were backfilled with status `'pending'` and verification method `'pre_verified_test'`.
- Zero premature workspaces, memberships, subscriptions, or trial claims were created.
- Zero platform administrators were created or bootstrapped.

---

## 2. Pre-Execution Target & Queue Verification

Prior to modifying files or executing pushes:

| Check | Expected | Measured | Status |
| :--- | :--- | :--- | :--- |
| **Project Reference** | `voyypkysddyrjuqimzya` | `voyypkysddyrjuqimzya` | **VERIFIED** |
| **Project Name** | `edvora-staging` | `edvora-staging` | **VERIFIED** |
| **Dev Project Isolation** | `sauphnaxchcouqslflsl` unlinked | 0 references in link configuration | **VERIFIED** |
| **Remote Ledger** | 00001–00019 applied, 00020 pending | Verified via `supabase migration list --remote` | **VERIFIED** |
| **Extension Check** | `pgcrypto` installed in `extensions` | Confirmed `extensions.digest` available | **VERIFIED** |

---

## 3. Minimal Migration Correction & Validation

### 3.1 Exact Diff Applied
In `supabase/migrations/00020_admin_approved_teacher_onboarding.sql`, only the unqualified `digest()` invocation was qualified with `extensions.`:

```diff
--- a/supabase/migrations/00020_admin_approved_teacher_onboarding.sql
+++ b/supabase/migrations/00020_admin_approved_teacher_onboarding.sql
@@ -385,7 +385,7 @@ SELECT
     THEN replace(split_part(lower(trim(u.email)), '@', 1), '.', '') || '@gmail.com'
     ELSE lower(trim(u.email))
   END AS canonical_email,
-  encode(digest(
+  encode(extensions.digest(
     CASE 
       WHEN split_part(lower(trim(u.email)), '@', 2) IN ('gmail.com', 'googlemail.com')
       THEN replace(split_part(lower(trim(u.email)), '@', 1), '.', '') || '@gmail.com'
```

### 3.2 Canonical Hash Equivalence Validation
Cryptographic hash output from `extensions.digest(..., 'sha256')` was verified against Node.js `createHash("sha256")` in `lib/auth/canonical.ts`:
- **Teacher Alpha (`sithijax2@gmail.com`):**
  - Canonical: `sithijax2@gmail.com`
  - Digest: `2eca32271c385bb0c91588c011b3380f11119d9a0eb75324b9ab283842a15582` (Exact Match)
- **Teacher Beta (`sithija.ws@gmail.com`):**
  - Canonical: `sithijaws@gmail.com` (Gmail dot normalization)
  - Digest: `2c10f3169a1ae5b50589ccf7a6a6f39aeafc88b0d3de36bdc10177fe1846be26` (Exact Match)

### 3.3 Pre-Execution Dry-Run
```bash
npx supabase db push --remote --dry-run
```
Confirmed strictly:
```json
{
  "dryRun": true,
  "migrations": ["00020_admin_approved_teacher_onboarding.sql"],
  "seeds": [],
  "roles": [],
  "target": {
    "project_name": "edvora-staging",
    "project_ref": "voyypkysddyrjuqimzya"
  }
}
```

---

## 4. Execution of Authorized Migration

Command executed:
```bash
npx supabase db push --remote --yes
```

### Execution Output
```json
Target: project edvora-staging (voyypkysddyrjuqimzya) · production
Initialising login role...
Skipping migration README.md...
Confirmed by --yes: Apply 1 migration on project edvora-staging (voyypkysddyrjuqimzya) · production
Applying migration 00020_admin_approved_teacher_onboarding.sql...
{
  "upToDate": false,
  "dryRun": false,
  "migrations": ["00020_admin_approved_teacher_onboarding.sql"],
  "seeds": [],
  "roles": [],
  "message": "Finished supabase db push.",
  "target": {
    "kind": "linked",
    "project_ref": "voyypkysddyrjuqimzya",
    "project_name": "edvora-staging",
    "environment": "production"
  }
}
```
**Exit Code:** `0` (Success).

---

## 5. Post-Migration Database Verification

### 5.1 Remote Migration Ledger
Query: `npx supabase migration list --remote`
```json
{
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
    {"local": "00020", "remote": "00020", "time": "00020"}
  ]
}
```
**Ledger Status:** Migrations `00001` through `00020` applied. Zero pending migrations.

---

### 5.2 Schema Objects & Constraints Verification
Verified via `npx supabase inspect db table-stats` and live constraint execution:
- **`public.teacher_applications` Table:**
  - Table Size: `16 kB`, Index Size: `64 kB`.
  - Primary Key: `teacher_applications_pkey` active.
  - Unique Constraint: `uq_teacher_applications_canonical_hash` active (scanned during backfill insert).
  - Status Index: `idx_teacher_applications_status` active.
  - User Index: `idx_teacher_applications_user` active.
  - Trigger: `teacher_applications_updated_at` active.
  - RLS: Row-level security enabled.
- **`public.tenants.tenants_plan_check` Constraint Test:**
  Live inserts were executed and immediately cleaned up to test the updated constraint:
  - `plan = 'invalid_plan_tier'`: **REJECTED** (`new row for relation "tenants" violates check constraint "tenants_plan_check"`).
  - `plan = 'starter'`: **ACCEPTED**.
  - `plan = 'growth'`: **ACCEPTED**.
  - `plan = 'pro'`: **ACCEPTED**.
  - `plan = 'enterprise'`: **ACCEPTED**.
  - `plan = 'free'`: **ACCEPTED**.

---

### 5.3 Function Security & Execution Privileges Verification
Live RPC invocation tests:

1. **Anonymous Callers:**
   - Call to `admin_approve_teacher_application`: **DENIED** (`SQLSTATE 42501 permission denied for function admin_approve_teacher_application`).
   - Call to `admin_reject_teacher_application`: **DENIED** (`SQLSTATE 42501 permission denied for function admin_reject_teacher_application`).
   - Privilege boundary confirmed: `REVOKE EXECUTE ... FROM PUBLIC, anon;`.

2. **Authenticated / Service Role without Admin Promotion:**
   - Call to `admin_approve_teacher_application` by `service_role` (no platform admin profile):
     **ABORTED** with `SQLSTATE 42501: Access denied. Platform administrator authorization required.`.
   - Call to `admin_reject_teacher_application` by `service_role`:
     **ABORTED** with `SQLSTATE 42501: Access denied. Platform administrator authorization required.`.
   - Internal check `public.is_platform_admin()` evaluates strictly and protects the stored procedure.

---

### 5.4 Backfill Results & Integrity
- **Teacher Applications Record Count:** Exactly `2` rows created.
- **Target Accounts Backfilled:**
  - Teacher Alpha (`id: 645a496d-5bc7-4052-98bd-ef93e50e0da2`)
  - Teacher Beta (`id: d3624259-29e8-4b3f-ad29-d8ec51962796`)
- **Status & Verification Method:**
  - `status`: `'pending'`
  - `verification_method`: `'pre_verified_test'`
  - `tenant_id`: `NULL`
- **Premature Workspace & Subscription Safeguard Verification:**
  - `public.tenants`: `0` rows (no tenant created).
  - `public.tenant_members`: `0` rows (no memberships assigned).
  - `public.tenant_subscriptions`: `0` rows (no subscriptions started).
  - `public.teacher_trial_claims`: `0` rows (no trial claims consumed).
  - `public.student_identities`: `0` rows (students untouched).
  - `public.platform_admins`: `0` rows (no admins created).

---

## 6. Operational Note & Next Step Recommendation

### Table Grants on `teacher_applications`
During direct PostgREST client queries (e.g. `serviceClient.from('teacher_applications').select('*')`), PostgreSQL returned:
```
ERROR: permission denied for table teacher_applications (SQLSTATE 42501)
```
**Analysis:** In PostgreSQL, RLS policies dictate row visibility, but table-level permissions govern access to the table itself. In migration `00020`, table `teacher_applications` was created by `postgres` with RLS policies, but without an explicit table-level grant (such as `GRANT SELECT, INSERT, UPDATE, DELETE ON public.teacher_applications TO authenticated, service_role;`, matching what migration `00011` did for `tenants` and `tenant_members`). Stored procedures (running as table owner `postgres`) operate cleanly. To allow the Next.js admin dashboard Server Actions (via `adminClient`) and authenticated users to query `teacher_applications` under RLS, an explicit table grant should be included when executing the first-admin bootstrap or via a follow-up migration.

---

## 7. Strict Restrictions Compliance

During this Phase F.1B.3 operation:
- **0** migrations other than `00020` were applied.
- **0** platform administrators were created or bootstrapped.
- **0** changes were made to development project `sauphnaxchcouqslflsl`.
- **0** changes were made to Vercel configurations or deployments.
- **0** production changes were performed.
- All operations halted immediately upon verification in compliance with protocol.
