CREATE TABLE IF NOT EXISTS social_campaign_submissions (
  id TEXT PRIMARY KEY,
  plan TEXT NOT NULL CHECK (plan IN ('Free', 'Premium')),
  title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 100),
  platform TEXT NOT NULL CHECK (platform IN ('Pinterest', 'Threads', 'X', 'Reddit', 'Facebook', 'LinkedIn', 'Other')),
  content_type TEXT NOT NULL CHECK (content_type IN ('Blog or article', 'Website', 'Product', 'Service', 'Portfolio', 'Social media post', 'Other')),
  target_url TEXT NOT NULL,
  description TEXT NOT NULL CHECK (length(description) BETWEEN 1 AND 1200),
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  review_note TEXT,
  ip_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_social_campaign_status_created
  ON social_campaign_submissions (status, created_at);
CREATE INDEX IF NOT EXISTS idx_social_campaign_ip_created
  ON social_campaign_submissions (ip_hash, created_at);