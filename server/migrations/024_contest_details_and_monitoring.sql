ALTER TABLE opportunities
  ADD COLUMN IF NOT EXISTS salary_min NUMERIC(12,2),
  ADD COLUMN IF NOT EXISTS salary_max NUMERIC(12,2),
  ADD COLUMN IF NOT EXISTS salary_text VARCHAR(180),
  ADD COLUMN IF NOT EXISTS workload_hours NUMERIC(6,2),
  ADD COLUMN IF NOT EXISTS vacancies VARCHAR(120),
  ADD COLUMN IF NOT EXISTS job_description TEXT,
  ADD COLUMN IF NOT EXISTS job_activities TEXT,
  ADD COLUMN IF NOT EXISTS requirements TEXT,
  ADD COLUMN IF NOT EXISTS benefits TEXT,
  ADD COLUMN IF NOT EXISTS selection_stages TEXT;
CREATE INDEX IF NOT EXISTS user_applications_active_idx ON user_applications(status,applied_at DESC) WHERE status NOT IN ('withdrawn','rejected');
CREATE TABLE IF NOT EXISTS opportunity_monitor_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  source_url TEXT NOT NULL,
  content_hash CHAR(64) NOT NULL,
  checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  http_status INTEGER,
  UNIQUE(opportunity_id,source_url)
);
CREATE TABLE IF NOT EXISTS user_application_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES user_applications(id) ON DELETE CASCADE,
  update_type VARCHAR(32) NOT NULL CHECK(update_type IN ('notice_changed','correction','schedule_changed','result_published','approval_list','other')),
  title VARCHAR(220) NOT NULL,
  summary TEXT NOT NULL,
  source_url TEXT,
  source_published_at TIMESTAMPTZ,
  detected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  read_at TIMESTAMPTZ,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX IF NOT EXISTS user_application_updates_app_idx ON user_application_updates(application_id,detected_at DESC);
ALTER TABLE user_applications ADD COLUMN IF NOT EXISTS candidate_registration_number VARCHAR(120);
ALTER TABLE user_applications ADD COLUMN IF NOT EXISTS candidate_name VARCHAR(160);
ALTER TABLE user_applications ADD COLUMN IF NOT EXISTS result_status VARCHAR(24) NOT NULL DEFAULT 'unknown' CHECK(result_status IN ('unknown','approved','rejected','waitlist','called'));
ALTER TABLE user_applications ADD COLUMN IF NOT EXISTS result_rank INTEGER;
