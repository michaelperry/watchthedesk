CREATE TABLE IF NOT EXISTS desk_trade_books (
 day TEXT PRIMARY KEY,
 snapshot TEXT,
 revision INTEGER NOT NULL DEFAULT 0,
 next_check INTEGER NOT NULL DEFAULT 0,
 lease TEXT,
 updated INTEGER NOT NULL DEFAULT 0,
 trigger_source TEXT
);
