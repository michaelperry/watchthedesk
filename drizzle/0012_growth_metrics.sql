CREATE TABLE IF NOT EXISTS desk_growth_events (
  visit TEXT NOT NULL,
  event TEXT NOT NULL CHECK (event IN ('page_view','video_start','video_half','cta_view','share_intent','signup_attempt','saved_no_email','check_email','confirmed')),
  page TEXT NOT NULL,
  landing TEXT NOT NULL,
  source TEXT NOT NULL,
  medium TEXT NOT NULL,
  campaign TEXT NOT NULL,
  content TEXT NOT NULL,
  scope TEXT NOT NULL DEFAULT '' CHECK (scope IN ('','all','next')),
  occurred_ms INTEGER NOT NULL,
  confirmation_key TEXT,
  PRIMARY KEY (visit, event, page, scope)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS desk_growth_expiry ON desk_growth_events(occurred_ms);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS desk_growth_confirmation ON desk_growth_events(confirmation_key) WHERE confirmation_key IS NOT NULL;
