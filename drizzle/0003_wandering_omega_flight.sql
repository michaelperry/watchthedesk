CREATE TABLE `desk_public_ballots` (
	`run_id` text NOT NULL,
	`anchor` text NOT NULL,
	`state` text NOT NULL,
	`started` integer NOT NULL,
	`result` text,
	`receipt` text,
	PRIMARY KEY(`run_id`, `anchor`)
);
--> statement-breakpoint
CREATE TABLE `desk_public_config` (
	`id` text PRIMARY KEY NOT NULL,
	`encrypted` text NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `desk_public_runs` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`created` integer NOT NULL,
	`active` integer DEFAULT 1 NOT NULL,
	`options` text NOT NULL,
	`packet` text,
	`share_id` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `desk_public_runs_share_id_unique` ON `desk_public_runs` (`share_id`);--> statement-breakpoint
CREATE INDEX `desk_public_owner` ON `desk_public_runs` (`owner`,`created`);