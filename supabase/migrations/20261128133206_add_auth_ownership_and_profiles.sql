/*
# Add authentication ownership and personalization profiles

1. Modified Tables
- `assignments`
  - New column `user_id` (uuid, nullable, defaults to the signed-in user) that links each
    saved assignment to the account that generated it. Existing anonymous rows keep a
    null owner: they are not deleted, they simply stop matching owner-scoped policies.
  - New index on `user_id` for fast history lookups.
2. New Tables
- `profiles`
  - `id` (uuid, primary key, defaults to the authenticated user) — one profile per account.
  - `display_name` (text) — the name used on generated papers.
  - `grade_level` (text) — e.g. "10th grade".
  - `default_subject`, `default_type`, `default_tone`, `default_length` (text) — Studio prefill defaults.
  - `personal_voice` (text) — a saved sentence in the user's own words, auto-applied to new work.
  - `created_at` (timestamptz).
3. Security
- Enable RLS on `profiles`.
- `assignments`: drop the single-tenant anon policies and replace with owner-scoped
  authenticated policies (each user sees only their own saved work).
- Grant SELECT/INSERT/UPDATE/DELETE on `profiles` to `authenticated` only.
- Grant SELECT/INSERT/UPDATE/DELETE on `assignments` to `authenticated` only, and revoke
  the anon grants since the app now requires sign-in.
*/

ALTER TABLE assignments
  ADD COLUMN IF NOT EXISTS user_id uuid DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS assignments_user_id_idx ON assignments (user_id);

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  grade_level text NOT NULL DEFAULT '',
  default_subject text NOT NULL DEFAULT 'English',
  default_type text NOT NULL DEFAULT 'essay',
  default_tone text NOT NULL DEFAULT 'balanced',
  default_length text NOT NULL DEFAULT 'medium',
  personal_voice text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON assignments TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON profiles TO authenticated;
REVOKE SELECT, INSERT, UPDATE, DELETE ON assignments FROM anon;

DROP POLICY IF EXISTS "anon_select_assignments" ON assignments;
DROP POLICY IF EXISTS "anon_insert_assignments" ON assignments;
DROP POLICY IF EXISTS "anon_update_assignments" ON assignments;
DROP POLICY IF EXISTS "anon_delete_assignments" ON assignments;

DROP POLICY IF EXISTS "select_own_assignments" ON assignments;
CREATE POLICY "select_own_assignments" ON assignments
FOR SELECT TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_assignments" ON assignments;
CREATE POLICY "insert_own_assignments" ON assignments
FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_assignments" ON assignments;
CREATE POLICY "update_own_assignments" ON assignments
FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_assignments" ON assignments;
CREATE POLICY "delete_own_assignments" ON assignments
FOR DELETE TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles
FOR SELECT TO authenticated
USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles
FOR INSERT TO authenticated
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles
FOR UPDATE TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "delete_own_profile" ON profiles;
CREATE POLICY "delete_own_profile" ON profiles
FOR DELETE TO authenticated
USING (auth.uid() = id);
