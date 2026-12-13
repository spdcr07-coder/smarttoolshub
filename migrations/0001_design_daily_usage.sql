CREATE TABLE IF NOT EXISTS design_daily_usage (
  ip_hash TEXT NOT NULL,
  usage_day TEXT NOT NULL,
  successful_designs INTEGER NOT NULL DEFAULT 0 CHECK (successful_designs >= 0 AND successful_designs <= 10),
  PRIMARY KEY (ip_hash, usage_day)
);
CREATE INDEX IF NOT EXISTS idx_design_daily_usage_day ON design_daily_usage (usage_day);
