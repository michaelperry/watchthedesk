CREATE TABLE `desk_daily_editions` (
	`id` text PRIMARY KEY NOT NULL,
	`date` text NOT NULL,
	`run_id` text NOT NULL,
	`state` text DEFAULT 'reserved' NOT NULL,
	`created` integer NOT NULL,
	`lease_until` integer DEFAULT 0 NOT NULL,
	`captured_at` text,
	`published_at` text,
	`expires_at` text NOT NULL,
	`snapshot` text,
	`snapshot_hash` text,
	`failure_code` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `desk_daily_editions_date_unique` ON `desk_daily_editions` (`date`);
--> statement-breakpoint
CREATE UNIQUE INDEX `desk_daily_editions_run_id_unique` ON `desk_daily_editions` (`run_id`);
