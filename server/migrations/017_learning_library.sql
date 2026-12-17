CREATE TABLE IF NOT EXISTS learning_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(180) NOT NULL,
  description TEXT,
  category VARCHAR(80) NOT NULL,
  resource_type VARCHAR(40) NOT NULL CHECK (resource_type IN ('legislation','official_guide','article','video','course','reference')),
  subject_id UUID REFERENCES study_subjects(id) ON DELETE SET NULL,
  source_id UUID NOT NULL REFERENCES official_sources(id) ON DELETE RESTRICT,
  resource_url TEXT NOT NULL,
  license_note VARCHAR(240) NOT NULL,
  reviewed BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS learning_resources_category_idx ON learning_resources(category,resource_type);
CREATE INDEX IF NOT EXISTS learning_resources_subject_idx ON learning_resources(subject_id);
CREATE INDEX IF NOT EXISTS learning_resources_reviewed_idx ON learning_resources(reviewed,created_at DESC);

INSERT INTO admin_roles(role_key,permissions) VALUES
  ('library_editor','["library.manage"]'::jsonb)
ON CONFLICT(role_key) DO NOTHING;
