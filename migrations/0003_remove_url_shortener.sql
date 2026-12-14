-- Permanently remove URL Shortener data only.
-- This migration intentionally leaves all other SmartToolsHub tables untouched.
DROP TABLE IF EXISTS short_links;
DROP TABLE IF EXISTS shortener_daily_usage;
