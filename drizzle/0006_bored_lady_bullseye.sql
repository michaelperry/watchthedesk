CREATE TABLE `desk_report_requests` (
	`id` text PRIMARY KEY NOT NULL,
	`run_id` text NOT NULL,
	`owner` text NOT NULL,
	`recipient` text NOT NULL,
	`access_hash` text NOT NULL,
	`created` integer NOT NULL,
	`expires` integer NOT NULL,
	`consent_version` text NOT NULL,
	`state` text NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`next_at` integer NOT NULL,
	`ready_at` integer,
	`lease` text,
	`provider_id` text,
	`last_error` text,
	FOREIGN KEY (`run_id`) REFERENCES `desk_public_runs`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `desk_report_requests_run_id_unique` ON `desk_report_requests` (`run_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `desk_report_requests_access_hash_unique` ON `desk_report_requests` (`access_hash`);--> statement-breakpoint
CREATE INDEX `desk_report_due` ON `desk_report_requests` (`state`,`next_at`);--> statement-breakpoint
CREATE TABLE `desk_scenario_runner` (
	`id` text PRIMARY KEY NOT NULL,
	`seen_at` integer NOT NULL
);
