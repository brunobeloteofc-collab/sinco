ALTER TABLE question_items
  DROP CONSTRAINT IF EXISTS question_items_origin_check;

ALTER TABLE question_items
  ADD CONSTRAINT question_items_origin_check
  CHECK (origin IN ('official','generated','reference'));

ALTER TABLE question_items
  ADD COLUMN IF NOT EXISTS topic VARCHAR(160),
  ADD COLUMN IF NOT EXISTS source_title VARCHAR(240),
  ADD COLUMN IF NOT EXISTS source_document_key VARCHAR(120),
  ADD COLUMN IF NOT EXISTS source_page INTEGER CHECK (source_page IS NULL OR source_page > 0),
  ADD COLUMN IF NOT EXISTS source_question_number INTEGER CHECK (source_question_number IS NULL OR source_question_number > 0);

CREATE INDEX IF NOT EXISTS question_items_topic_idx
  ON question_items(subject_id,topic,created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS question_items_source_question_uidx
  ON question_items(source_document_key,source_question_number)
  WHERE source_document_key IS NOT NULL AND source_question_number IS NOT NULL;

INSERT INTO study_subjects(name,category)
VALUES ('Matemática','Conhecimentos gerais')
ON CONFLICT(name) DO NOTHING;
