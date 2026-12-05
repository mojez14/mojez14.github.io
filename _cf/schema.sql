CREATE TABLE IF NOT EXISTS codes (
  code TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL,
  revoked INTEGER NOT NULL DEFAULT 0,
  note TEXT DEFAULT '',
  last_used INTEGER
);
CREATE INDEX IF NOT EXISTS codes_created ON codes (created_at DESC);
