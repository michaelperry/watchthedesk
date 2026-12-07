CREATE TABLE IF NOT EXISTS desk_model_budget_reservations(
  id TEXT PRIMARY KEY, day TEXT NOT NULL, kind TEXT NOT NULL,
  max_cents INTEGER NOT NULL CHECK (max_cents BETWEEN 1 AND 1000), created_ms INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS desk_model_budget_day ON desk_model_budget_reservations(day);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS desk_lean_once_per_day ON desk_model_budget_reservations(day) WHERE kind='lean-daily';
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS desk_model_attempt_events(
  reservation_id TEXT NOT NULL REFERENCES desk_model_budget_reservations(id),
  anchor TEXT NOT NULL, stage TEXT NOT NULL, at_ms INTEGER NOT NULL,
  model TEXT NOT NULL, http_status INTEGER, request_id TEXT, usage_json TEXT,
  PRIMARY KEY(reservation_id,anchor,stage)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS desk_lean_daily_editions(
  day TEXT PRIMARY KEY, id TEXT NOT NULL UNIQUE, captured_ms INTEGER NOT NULL,
  published_ms INTEGER NOT NULL, snapshot TEXT NOT NULL, snapshot_hash TEXT NOT NULL
);
