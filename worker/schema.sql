CREATE TABLE IF NOT EXISTS wa_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  phone TEXT NOT NULL,
  business TEXT NOT NULL DEFAULT '',
  niche TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  consent_source TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued',
  attempts INTEGER NOT NULL DEFAULT 0,
  error TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  sent_at TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS wa_queue_unique_pending
ON wa_queue(phone) WHERE status IN ('queued','sent');
CREATE TABLE IF NOT EXISTS wa_optouts (
  phone TEXT PRIMARY KEY,
  created_at TEXT NOT NULL
);
