-- Written by the trusted readiness verifier, not by the paid runner.
CREATE TABLE IF NOT EXISTS desk_lean_daily_readiness(
 day TEXT PRIMARY KEY,
 checked_ms INTEGER NOT NULL,
 expires_ms INTEGER NOT NULL CHECK (expires_ms > checked_ms),
 source_policy_id TEXT NOT NULL,
 rates_sha256 TEXT NOT NULL,
 budget_scope TEXT NOT NULL CHECK (budget_scope = 'all-desk-metered'),
 verified_canary_id TEXT NOT NULL
);
