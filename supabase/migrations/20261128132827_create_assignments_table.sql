/*
# Create assignments table (single-tenant, no auth)

1. New Tables
- `assignments`
  - `id` (uuid, primary key, auto-generated)
  - `title` (text, not null) — display title of the generated work
  - `subject` (text, not null, default 'General') — school subject
  - `assignment_type` (text, not null, default 'essay') — essay, report, paragraph, short-answers
  - `tone` (text, not null, default 'balanced') — casual, balanced, formal
  - `length` (text, not null, default 'medium') — short, medium, long
  - `prompt` (text, not null, default '') — the original user instructions
  - `content` (text, not null, default '') — the generated work text
  - `created_at` (timestamptz, default now())
2. Security
- Enable RLS on `assignments`.
- Grant SELECT, INSERT, UPDATE, DELETE to `anon` + `authenticated` (no sign-in in this app).
- Allow anon + authenticated CRUD because this is a single-tenant, intentionally shared workspace.
*/

CREATE TABLE IF NOT EXISTS assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subject text NOT NULL DEFAULT 'General',
  assignment_type text NOT NULL DEFAULT 'essay',
  tone text NOT NULL DEFAULT 'balanced',
  length text NOT NULL DEFAULT 'medium',
  prompt text NOT NULL DEFAULT '',
  content text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON assignments TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_assignments" ON assignments;
CREATE POLICY "anon_select_assignments" ON assignments
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_assignments" ON assignments;
CREATE POLICY "anon_insert_assignments" ON assignments
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_assignments" ON assignments;
CREATE POLICY "anon_update_assignments" ON assignments
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_assignments" ON assignments;
CREATE POLICY "anon_delete_assignments" ON assignments
FOR DELETE TO anon, authenticated USING (true);
