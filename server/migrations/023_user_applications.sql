CREATE TABLE IF NOT EXISTS user_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  status VARCHAR(24) NOT NULL DEFAULT 'registered' CHECK (status IN ('registered','documents_pending','ready','exam_completed','approved','rejected','withdrawn')),
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notes TEXT,
  edital_analysis JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id,opportunity_id)
);
CREATE INDEX IF NOT EXISTS user_applications_user_idx ON user_applications(user_id,applied_at DESC);
CREATE TABLE IF NOT EXISTS user_application_checklist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES user_applications(id) ON DELETE CASCADE,
  title VARCHAR(220) NOT NULL,
  description TEXT,
  category VARCHAR(32) NOT NULL DEFAULT 'document',
  required BOOLEAN NOT NULL DEFAULT TRUE,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS user_application_checklist_app_idx ON user_application_checklist(application_id,sort_order);
