ALTER TABLE opportunities
  ADD COLUMN IF NOT EXISTS verified_by UUID REFERENCES users(id) ON DELETE SET NULL;

INSERT INTO admin_roles(role_key,permissions) VALUES
  ('super_admin','["*"]'::jsonb),
  ('opportunities_manager','["opportunities.manage","notifications.manage"]'::jsonb),
  ('questions_editor','["questions.manage"]'::jsonb)
ON CONFLICT(role_key) DO NOTHING;

CREATE INDEX IF NOT EXISTS opportunities_verified_at_idx ON opportunities(verified_at DESC);
