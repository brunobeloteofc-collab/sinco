ALTER TABLE study_groups
  ADD COLUMN IF NOT EXISTS invite_code UUID NOT NULL DEFAULT gen_random_uuid();
CREATE UNIQUE INDEX IF NOT EXISTS study_groups_invite_code_idx ON study_groups(invite_code);
