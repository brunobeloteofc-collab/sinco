CREATE UNIQUE INDEX IF NOT EXISTS community_reports_reporter_post_once_idx
  ON community_reports(reporter_id,post_id);
CREATE INDEX IF NOT EXISTS community_reports_status_created_idx
  ON community_reports(status,created_at DESC);
