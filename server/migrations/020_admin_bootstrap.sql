CREATE TABLE IF NOT EXISTS admin_bootstrap_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(254) NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  consumed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS admin_bootstrap_tokens_expiry_idx
  ON admin_bootstrap_tokens(expires_at) WHERE consumed_at IS NULL;
