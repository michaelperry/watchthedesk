CREATE TABLE IF NOT EXISTS email_morning_contacts (
 id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, cycle TEXT NOT NULL UNIQUE,
 status TEXT NOT NULL CHECK (status IN ('pending','active','unsubscribed')), requested_at INTEGER NOT NULL,
 updated_at INTEGER NOT NULL, confirmed_at INTEGER, withdrawn_at INTEGER, consent_version TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS email_morning_editions (
 day TEXT PRIMARY KEY, payload TEXT NOT NULL, frozen_at INTEGER NOT NULL, publish_key TEXT NOT NULL UNIQUE
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS email_morning_outbox (
 id TEXT PRIMARY KEY, contact_id INTEGER NOT NULL REFERENCES email_morning_contacts(id),
 cycle TEXT NOT NULL, kind TEXT NOT NULL CHECK (kind IN ('confirm','edition')),
 day TEXT REFERENCES email_morning_editions(day), created_at INTEGER NOT NULL, next_at INTEGER NOT NULL,
 attempts INTEGER NOT NULL DEFAULT 0, state TEXT NOT NULL, lease TEXT, error TEXT, provider_id TEXT
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS email_morning_due ON email_morning_outbox(state, next_at);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS email_morning_contact_jobs ON email_morning_outbox(contact_id, kind, created_at);
