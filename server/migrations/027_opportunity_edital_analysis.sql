ALTER TABLE opportunities ADD COLUMN IF NOT EXISTS edital_analysis JSONB NOT NULL DEFAULT '{}'::jsonb;
