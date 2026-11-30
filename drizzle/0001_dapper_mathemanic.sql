CREATE TABLE `email_episodes` (
	`episode` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`path` text NOT NULL,
	`published_at` integer NOT NULL,
	`publish_key` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `email_outbox` (
	`id` text PRIMARY KEY NOT NULL,
	`subscriber_id` integer NOT NULL,
	`cycle` text NOT NULL,
	`kind` text NOT NULL,
	`episode` text,
	`created_at` integer NOT NULL,
	`state` text NOT NULL,
	`attempts` integer NOT NULL,
	`next_at` integer NOT NULL,
	`lease` text,
	`provider_id` text,
	`last_error` text,
	FOREIGN KEY (`subscriber_id`) REFERENCES `email_subscribers`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`episode`) REFERENCES `email_episodes`(`episode`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `email_outbox_due` ON `email_outbox` (`state`,`next_at`);--> statement-breakpoint
CREATE TABLE `email_subscribers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`email` text NOT NULL,
	`cycle` text NOT NULL,
	`preference` text NOT NULL,
	`episode` text,
	`status` text NOT NULL,
	`requested_at` integer NOT NULL,
	`confirmed_at` integer,
	`unsubscribed_at` integer,
	`updated_at` integer NOT NULL,
	`consent_version` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `email_subscribers_email_unique` ON `email_subscribers` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `email_subscribers_cycle_unique` ON `email_subscribers` (`cycle`);