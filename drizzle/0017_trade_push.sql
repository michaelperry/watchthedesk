CREATE TABLE IF NOT EXISTS desk_push_subscriptions (
 id TEXT PRIMARY KEY,
 endpoint TEXT NOT NULL UNIQUE,
 p256dh TEXT NOT NULL,
 auth TEXT NOT NULL,
 created INTEGER NOT NULL,
 cadence TEXT NOT NULL CHECK(cadence IN ('all','recap')),
 tested INTEGER
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS desk_push_by_created ON desk_push_subscriptions(created);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS desk_push_deliveries (
 subscriber TEXT NOT NULL REFERENCES desk_push_subscriptions(id) ON DELETE CASCADE,
 event_id TEXT NOT NULL,
 attempted INTEGER NOT NULL,
 state TEXT NOT NULL,
 PRIMARY KEY(subscriber,event_id)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS desk_push_attempted ON desk_push_deliveries(attempted);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS desk_push_limits (
 bucket TEXT PRIMARY KEY,
 hour INTEGER NOT NULL,
 attempts INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS desk_push_limits_hour ON desk_push_limits(hour);
