-- ---------------------------------------------------------------------------
-- One-off cleanup: reconcile existing user emails to trimmed-lowercase form.
--
-- Why: before the AuthService email-normalization fix, emails were stored
-- verbatim against a case-sensitive unique constraint. A user who first
-- registered as "Marwa@Gmail.com" could not log in as "marwa@gmail.com", and a
-- failed re-onboarding attempt could leave a duplicate "stale" row that differs
-- only by case. The application code now normalizes on signup/login, but rows
-- written before the fix still carry their original casing/whitespace.
--
-- This script is NOT run automatically (it lives outside src/main/resources so
-- Spring's data.sql initializer never picks it up). Run it MANUALLY against the
-- target database, inside a transaction, after reviewing the STEP 1 report.
--
-- Usage (PostgreSQL):
--   psql "$DATABASE_URL" -f backend/scripts/normalize_user_emails.sql
--
-- IMPORTANT: take a backup / snapshot first. Deletes are intentionally left
-- commented out — a human must decide which duplicate to keep.
-- ---------------------------------------------------------------------------

BEGIN;

-- STEP 1 — REPORT: find emails that collide once normalized (case/whitespace).
-- Review this output before running anything below. Each group here is a set of
-- rows that map to the same normalized email and therefore needs a human to
-- decide which row is the real account to keep.
SELECT lower(trim(email)) AS normalized_email,
       count(*)            AS row_count,
       array_agg(id ORDER BY created_at) AS user_ids,
       array_agg(email ORDER BY created_at) AS raw_emails
FROM users
GROUP BY lower(trim(email))
HAVING count(*) > 1
ORDER BY normalized_email;

-- STEP 2 — SAFE NORMALIZATION: lowercase/trim every row that can be normalized
-- WITHOUT colliding with another row. Rows that are part of a duplicate group
-- (STEP 1) are left untouched for manual handling in STEP 3.
UPDATE users u
SET email = lower(trim(u.email))
WHERE u.email <> lower(trim(u.email))
  AND NOT EXISTS (
      SELECT 1 FROM users other
      WHERE other.id <> u.id
        AND lower(trim(other.email)) = lower(trim(u.email))
  );

-- STEP 3 — MANUAL: resolve the duplicate groups from STEP 1 by hand.
-- For each group, keep the canonical account (usually the oldest / the one that
-- actually owns projects and issues) and remove or re-point the stale duplicate.
-- Example (fill in real ids after reviewing STEP 1 — DO NOT run blindly):
--
--   -- re-point any data owned by the stale row to the canonical row, e.g.:
--   -- UPDATE projects SET owner_id = <keep_id> WHERE owner_id = <stale_id>;
--   -- UPDATE issues   SET assignee_id = <keep_id> WHERE assignee_id = <stale_id>;
--   -- then remove the stale duplicate:
--   -- DELETE FROM users WHERE id = <stale_id>;
--   -- finally normalize the survivor:
--   -- UPDATE users SET email = lower(trim(email)) WHERE id = <keep_id>;

-- Review the effect of STEP 2, then COMMIT (or ROLLBACK to abort).
-- COMMIT;
ROLLBACK;
