ALTER TABLE opportunities
  ADD COLUMN IF NOT EXISTS official_source_id UUID REFERENCES official_sources(id) ON DELETE RESTRICT;
CREATE INDEX IF NOT EXISTS opportunities_official_source_idx ON opportunities(official_source_id);
