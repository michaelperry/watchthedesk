-- Separately applied in controlled migration, not created by operator requests.
CREATE TABLE IF NOT EXISTS desk_budget_cutover (
 day TEXT PRIMARY KEY, verified_ms INTEGER NOT NULL, expires_ms INTEGER NOT NULL,
 evidence_sha256 TEXT NOT NULL, historical_max_cents INTEGER NOT NULL CHECK(historical_max_cents>=0),
 sources_isolated INTEGER NOT NULL CHECK(sources_isolated=1)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS desk_sportsbook_paper_pending (
 id TEXT PRIMARY KEY, day TEXT NOT NULL UNIQUE, expires_ms INTEGER NOT NULL,
 packet TEXT NOT NULL, frozen_sha TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS desk_sportsbook_paper_editions (
 day TEXT PRIMARY KEY, id TEXT NOT NULL UNIQUE, published_ms INTEGER NOT NULL,
 payload TEXT NOT NULL, sha256 TEXT NOT NULL
);
