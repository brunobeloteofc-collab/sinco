CREATE TABLE IF NOT EXISTS ai_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider VARCHAR(40) NOT NULL DEFAULT 'cloudflare',
  model VARCHAR(160) NOT NULL,
  input_characters INTEGER NOT NULL DEFAULT 0 CHECK (input_characters >= 0),
  output_characters INTEGER NOT NULL DEFAULT 0 CHECK (output_characters >= 0),
  status VARCHAR(20) NOT NULL CHECK (status IN ('success','error')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ai_usage_user_created_idx ON ai_usage(user_id,created_at DESC);
