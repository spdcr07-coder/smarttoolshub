-- SmartToolsHub anonymous, aggregate usage analytics
-- Run once in the smarttoolshub-usage D1 database.
CREATE TABLE IF NOT EXISTS tool_daily_usage (
  usage_day TEXT NOT NULL,
  tool_key TEXT NOT NULL,
  opens INTEGER NOT NULL DEFAULT 0 CHECK (opens >= 0),
  PRIMARY KEY (usage_day, tool_key)
);
CREATE INDEX IF NOT EXISTS idx_tool_daily_usage_day
ON tool_daily_usage (usage_day);
