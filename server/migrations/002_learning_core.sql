CREATE TABLE IF NOT EXISTS opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_key VARCHAR(180) NOT NULL UNIQUE,
  institution VARCHAR(180) NOT NULL,
  position_title VARCHAR(180) NOT NULL,
  education_level VARCHAR(80),
  state_code CHAR(2),
  municipality VARCHAR(120),
  organizer VARCHAR(180),
  status VARCHAR(32) NOT NULL CHECK (status IN ('planned','authorized','committee','board_defined','notice_published','applications_open','applications_closed','in_progress','completed','cancelled')),
  source_url TEXT NOT NULL,
  notice_url TEXT,
  published_at TIMESTAMPTZ,
  applications_start_at TIMESTAMPTZ,
  applications_end_at TIMESTAMPTZ,
  exam_at TIMESTAMPTZ,
  verified_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  verification_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS opportunities_status_idx ON opportunities(status);
CREATE INDEX IF NOT EXISTS opportunities_location_idx ON opportunities(state_code, municipality);
CREATE INDEX IF NOT EXISTS opportunities_deadline_idx ON opportunities(applications_end_at);

CREATE TABLE IF NOT EXISTS opportunity_favorites (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY(user_id, opportunity_id)
);

CREATE TABLE IF NOT EXISTS study_subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(140) NOT NULL UNIQUE,
  category VARCHAR(100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS study_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(160) NOT NULL,
  target_exam VARCHAR(180),
  target_date DATE,
  weekly_minutes INTEGER NOT NULL DEFAULT 0 CHECK (weekly_minutes >= 0),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS study_plans_user_active_idx ON study_plans(user_id, active);
CREATE TABLE IF NOT EXISTS study_plan_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES study_plans(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES study_subjects(id) ON DELETE SET NULL,
  title VARCHAR(180) NOT NULL,
  weekday SMALLINT CHECK (weekday BETWEEN 0 AND 6),
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0),
  position INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS study_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES study_subjects(id) ON DELETE SET NULL,
  title VARCHAR(180) NOT NULL,
  notes TEXT,
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0),
  studied_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS study_sessions_user_date_idx ON study_sessions(user_id, studied_at DESC);

CREATE TABLE IF NOT EXISTS question_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID REFERENCES study_subjects(id) ON DELETE SET NULL,
  origin VARCHAR(20) NOT NULL CHECK (origin IN ('official','generated')),
  institution VARCHAR(180),
  exam_board VARCHAR(120),
  exam_year SMALLINT,
  statement TEXT NOT NULL,
  alternatives JSONB NOT NULL DEFAULT '[]'::jsonb,
  answer_key VARCHAR(8),
  explanation TEXT,
  source_url TEXT,
  reviewed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS question_items_subject_origin_idx ON question_items(subject_id, origin);
CREATE TABLE IF NOT EXISTS question_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES question_items(id) ON DELETE CASCADE,
  selected_answer VARCHAR(8),
  is_correct BOOLEAN,
  elapsed_seconds INTEGER CHECK (elapsed_seconds >= 0),
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS question_attempts_user_date_idx ON question_attempts(user_id, attempted_at DESC);

CREATE TABLE IF NOT EXISTS diary_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(180) NOT NULL,
  body TEXT,
  mood VARCHAR(32),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS diary_entries_user_date_idx ON diary_entries(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS user_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category VARCHAR(80) NOT NULL,
  title VARCHAR(180) NOT NULL,
  body TEXT NOT NULL,
  target_url TEXT,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS user_notifications_user_unread_idx ON user_notifications(user_id, created_at DESC) WHERE read_at IS NULL;
