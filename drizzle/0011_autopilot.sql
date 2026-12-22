CREATE TABLE IF NOT EXISTS desk_auto_days (
 day TEXT PRIMARY KEY,
 fixtures TEXT NOT NULL DEFAULT '[]',
 finals TEXT NOT NULL DEFAULT '[]',
 reports TEXT NOT NULL DEFAULT '[]',
 hold_code TEXT,
 updated INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS desk_auto_jobs (
 job_key TEXT PRIMARY KEY,
 day TEXT NOT NULL,
 spend_day TEXT NOT NULL,
 kind TEXT NOT NULL CHECK(kind IN ('picks','astra')),
 provider TEXT NOT NULL,
 slots TEXT NOT NULL,
 request_hash TEXT NOT NULL,
 max_cents INTEGER NOT NULL CHECK(max_cents BETWEEN 1 AND 900),
 created INTEGER NOT NULL,
 state TEXT NOT NULL CHECK(state IN ('claimed','failed','published')),
 code TEXT,
 accepted TEXT NOT NULL DEFAULT '[]',
 rejected TEXT NOT NULL DEFAULT '[]',
 receipt TEXT,
 sealed TEXT,
 result TEXT,
 results TEXT NOT NULL DEFAULT '[]',
 completed INTEGER
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS desk_auto_jobs_daily ON desk_auto_jobs(day,kind,provider);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS desk_auto_jobs_spending ON desk_auto_jobs(spend_day,kind);
