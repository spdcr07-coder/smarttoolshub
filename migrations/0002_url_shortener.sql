CREATE TABLE IF NOT EXISTS short_links (
  code TEXT PRIMARY KEY CHECK (length(code) BETWEEN 6 AND 12),
  destination_url TEXT NOT NULL CHECK (length(destination_url) BETWEEN 8 AND 2048),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  expires_at TEXT,
  click_count INTEGER NOT NULL DEFAULT 0 CHECK (click_count >= 0)
);

CREATE INDEX IF NOT EXISTS idx_short_links_created_at
ON short_links(created_at);

CREATE INDEX IF NOT EXISTS idx_short_links_expires_at
ON short_links(expires_at);


CREATE TABLE IF NOT EXISTS shortener_daily_usage (
  ip_hash TEXT NOT NULL,
  usage_day TEXT NOT NULL,
  created_links INTEGER NOT NULL DEFAULT 0 CHECK (created_links >= 0),
  PRIMARY KEY (ip_hash, usage_day)
);
