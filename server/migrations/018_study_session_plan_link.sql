ALTER TABLE study_sessions
  ADD COLUMN IF NOT EXISTS plan_id UUID REFERENCES study_plans(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS study_sessions_user_plan_date_idx
  ON study_sessions(user_id,plan_id,studied_at DESC)
  WHERE plan_id IS NOT NULL;
