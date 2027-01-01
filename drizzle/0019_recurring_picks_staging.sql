-- Versioned Picks staging only; installing it does not start generation.
CREATE TABLE IF NOT EXISTS desk_picks_waves (
 target_day TEXT NOT NULL, wave TEXT NOT NULL, claimed_ms INTEGER NOT NULL, manifest_sha TEXT NOT NULL,
 PRIMARY KEY(target_day,wave)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS desk_picks_batches (
 id TEXT PRIMARY KEY REFERENCES desk_model_budget_reservations(id), target_day TEXT NOT NULL,
 wave TEXT NOT NULL, anchor TEXT NOT NULL, state TEXT NOT NULL, request_ids TEXT NOT NULL,
 provider_request TEXT, terminal_ms INTEGER
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS desk_picks_slot_holds (
 target_day TEXT NOT NULL, fixture_id TEXT NOT NULL, anchor TEXT NOT NULL,
 batch_id TEXT NOT NULL REFERENCES desk_picks_batches(id),
 PRIMARY KEY(target_day,fixture_id,anchor)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS desk_picks_inbox (
 fixture_id TEXT NOT NULL, day TEXT NOT NULL, anchor TEXT NOT NULL, starts_ms INTEGER NOT NULL,
 receipt_ms INTEGER NOT NULL, batch_id TEXT NOT NULL REFERENCES desk_picks_batches(id),
 manifest_sha TEXT NOT NULL, pick_json TEXT NOT NULL, PRIMARY KEY(fixture_id,day,anchor)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS desk_picks_inbox_by_day ON desk_picks_inbox(day,fixture_id);
