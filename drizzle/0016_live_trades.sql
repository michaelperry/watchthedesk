CREATE TABLE IF NOT EXISTS desk_trade_reviews (
 id TEXT PRIMARY KEY,
 day TEXT NOT NULL,
 slot INTEGER NOT NULL,
 state TEXT NOT NULL CHECK(state IN ('claimed','ready','failed','applied','expired')),
 micros INTEGER NOT NULL CHECK(micros BETWEEN 1 AND 10000000),
 created INTEGER NOT NULL,
 completed INTEGER,
 code TEXT,
 input_tokens INTEGER,
 output_tokens INTEGER,
 decision TEXT,
 UNIQUE(day,slot)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS desk_trade_reviews_by_day ON desk_trade_reviews(day, state, slot);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS desk_trade_recaps (
 day TEXT PRIMARY KEY,
 created INTEGER NOT NULL,
 recap TEXT NOT NULL
);
