# Edvora — Phase F.1B.2: Staging Migration Execution Report

**Document Date:** November 28, 2026  
**Target Environment:** Staging (`edvora-staging`, Ref: `voyypkysddyrjuqimzya`)  
**Protected Environment:** Development (`sauphnaxchcouqslflsl` — Detached & Untouched)  
**Target Migration:** `supabase/migrations/00020_admin_approved_teacher_onboarding.sql`  
**Status:** **EXECUTION FAILED AT STATEMENT 20 (ATOMIC ROLLBACK VERIFIED) — AWAITING USER AUTHORIZATION**

---

## 1. Target Verification Immediately Before Execution

Mandatory preflight checks were completed immediately prior to execution:

| Check | Expected | Measured | Status |
| :--- | :--- | :--- | :--- |
| **Project Reference** | `voyypkysddyrjuqimzya` | `voyypkysddyrjuqimzya` | **VERIFIED** |
| **Project Name** | `edvora-staging` | `edvora-staging` | **VERIFIED** |
| **Dev Project Isolation** | `sauphnaxchcouqslflsl` unlinked | 0 references in link files | **VERIFIED** |
| **Remote Ledger** | 00001–00019 applied | Confirmed via `migration list --remote` | **VERIFIED** |
| **Dry-Run Queue** | Exactly `00020` | Confirmed via `db push --remote --dry-run` | **VERIFIED** |

### Dry-Run Output Prior to Push
```json
Target: project edvora-staging (voyypkysddyrjuqimzya) · production
Initialising login role...
DRY RUN: migrations will *not* be pushed to the database.
Skipping migration README.md...
Would push these migrations:
 • 00020_admin_approved_teacher_onboarding.sql
{
  "upToDate": false,
  "dryRun": true,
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

---

## 2. Execution of Authorized Migration

In accordance with authorization, the command was executed:
```bash
npx supabase db push --remote --yes
```

### CLI Execution Failure Result
**Exit Code:** `1`  
**CLI Error Payload:**
```json
{
  "target": {
    "kind": "linked",
    "project_ref": "voyypkysddyrjuqimzya",
    "project_name": "edvora-staging",
    "environment": "production"
  },
  "_tag": "Error",
  "error": {
    "code": "DbPushApplyError",
    "message": "ERROR: function digest(text, unknown) does not exist (SQLSTATE 42883)\nAt statement: 20\n-- ─── 5. IDEMPOTENT BACKFILL OF EXISTING UNPROVISIONED TEACHER ACCOUNTS ──────\n-- Explicitly backfills only the authorized staging test accounts (Teacher Alpha & Beta).\n-- Canonical hashes match the exact output of lib/auth/canonical.ts.\nINSERT INTO public.teacher_applications (\n  user_id,\n  email,\n  canonical_email,\n  canonical_email_hash,\n  full_name,\n  phone_number,\n  institute_name,\n  workspace_slug,\n  status,\n  verification_method,\n  created_at\n)\nSELECT\n  u.id,\n  u.email,\n  CASE \n    WHEN split_part(lower(trim(u.email)), '@', 2) IN ('gmail.com', 'googlemail.com')\n    THEN replace(split_part(lower(trim(u.email)), '@', 1), '.', '') || '@gmail.com'\n    ELSE lower(trim(u.email))\n  END AS canonical_email,\n  encode(digest(\n         ^"
  }
}
```

---

## 3. Root Cause Analysis

### Cause of Failure
In Supabase hosted PostgreSQL databases:
1. Extensions (including `pgcrypto`) are installed into the dedicated `extensions` schema rather than `public`.
2. When the Supabase CLI executes migration scripts against the remote PostgreSQL instance, the session `search_path` resolves to `public`, not `extensions`.
3. In statement 20 (lines 388–394 of `00020_admin_approved_teacher_onboarding.sql`), the function call:
   ```sql
   encode(digest(..., 'sha256'), 'hex')
   ```
   calls `digest()` without qualifying the `extensions` schema. PostgreSQL is unable to find `digest(text, unknown)` in `pg_catalog` or `public`, throwing `SQLSTATE 42883` (undefined function).

### Recommended Resolution
In PostgreSQL 17 (the staging database engine), `sha256(bytea)` is a built-in function in `pg_catalog`. Furthermore, `extensions.digest(...)` is also available if `pgcrypto` is referenced explicitly.
The cleanest, most portable, and schema-independent solution for PostgreSQL is:
```sql
encode(sha256(convert_to(canonical_email, 'UTF8')), 'hex')
```
or explicitly qualifying the schema:
```sql
encode(extensions.digest(convert_to(canonical_email, 'UTF8'), 'sha256'), 'hex')
```
Both produce identical 64-character lowercase SHA-256 hex strings matching `lib/auth/canonical.ts`.

---

## 4. Post-Failure Database Integrity Verification

Immediately following the failure, a remote migration ledger check was executed to verify atomic transaction behavior:
```bash
npx supabase migration list --remote
```

**Measured State:**
- Migrations `00001` through `00019` remain applied.
- Migration `00020` remains unapplied (`remote: ""`).
- **Transactional Rollback Confirmed:** PostgreSQL rolled back the entire migration transaction atomically. No tables (`teacher_applications`), constraints, or stored procedures were left in a partial state.
- **Zero Data Mutated:** Existing data in `tenants`, `profiles`, `auth.users`, and `tenant_members` remains 100% untouched.

---

## 5. Strict Adherence to Safety Directives

In accordance with:
> *"If execution fails, STOP. Do not retry blindly."*  
> *"STOP immediately after successful verification and await further authorization."*

- **Zero Blind Retries:** No subsequent migration commands were executed.
- **Zero File Modifications:** `00020_admin_approved_teacher_onboarding.sql` has NOT been edited yet.
- **Zero Admin Accounts Created:** No bootstrap SQL was run.
- **Zero Vercel/Production Changes:** Environment remains strictly isolated.

---

## 6. Action Required from User

To resolve this issue and apply migration `00020`:
1. Authorize updating line 388 of `supabase/migrations/00020_admin_approved_teacher_onboarding.sql` to explicitly qualify the schema (`extensions.digest`) or use native PostgreSQL `pg_catalog.sha256`.
2. Authorize re-running `npx supabase db push --remote --yes` once updated.
