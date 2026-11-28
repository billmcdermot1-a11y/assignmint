/*
# Add citations storage to assignments

1. Modified Tables
- `assignments`
  - New column `citations` (jsonb, not null, default empty array) — stores the list of
    sources the student attaches to a piece of work, each with author, title,
    source/publisher, year, and optional URL. Exported into the PDF's citation section.
2. Security
- No policy changes: the column is covered by the existing owner-scoped
  authenticated policies on `assignments`.
*/

ALTER TABLE assignments
  ADD COLUMN IF NOT EXISTS citations jsonb NOT NULL DEFAULT '[]';
