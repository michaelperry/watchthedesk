CREATE TABLE `desk_delivery_contacts` (
	`id` text PRIMARY KEY NOT NULL,
	`member_id` text,
	`channel` text NOT NULL,
	`address_hash` text NOT NULL,
	`address` text NOT NULL,
	`consent_version` text NOT NULL,
	`created_at` integer NOT NULL,
	`opted_at` integer NOT NULL,
	`verified_at` integer,
	`enabled` integer DEFAULT 0 NOT NULL,
	`opted_out_at` integer,
	`suppressed_at` integer,
	`confirmation_hash` text,
	`confirmation_expires` integer,
	`last_confirmation` integer,
	`unsubscribe_hash` text NOT NULL,
	FOREIGN KEY (`member_id`) REFERENCES `desk_delivery_members`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `desk_delivery_contacts_address_hash_unique` ON `desk_delivery_contacts` (`address_hash`);
--> statement-breakpoint
CREATE UNIQUE INDEX `desk_delivery_contacts_confirmation_hash_unique` ON `desk_delivery_contacts` (`confirmation_hash`);
--> statement-breakpoint
CREATE UNIQUE INDEX `desk_delivery_contacts_unsubscribe_hash_unique` ON `desk_delivery_contacts` (`unsubscribe_hash`);
--> statement-breakpoint
CREATE INDEX `desk_delivery_member_contacts` ON `desk_delivery_contacts` (`member_id`,`channel`);
--> statement-breakpoint
CREATE TABLE `desk_delivery_mail_events` (
	`id` text PRIMARY KEY NOT NULL,
	`type` text NOT NULL,
	`provider_id` text NOT NULL,
	`received_at` integer NOT NULL,
	`processed_at` integer
);
--> statement-breakpoint
CREATE INDEX `desk_delivery_mail_events_pending` ON `desk_delivery_mail_events` (`processed_at`,`received_at`);
--> statement-breakpoint
CREATE TABLE `desk_delivery_members` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`stripe_customer` text,
	`stripe_subscription` text,
	`billing_status` text DEFAULT 'none' NOT NULL,
	`paid_through` integer,
	`reconciled_at` integer,
	`price_id` text,
	`checkout_key` text,
	`checkout_id` text,
	`checkout_url` text,
	`checkout_expires` integer,
	`billing_lease` text,
	`billing_lease_until` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `desk_delivery_members_stripe_customer_unique` ON `desk_delivery_members` (`stripe_customer`);
--> statement-breakpoint
CREATE UNIQUE INDEX `desk_delivery_members_stripe_subscription_unique` ON `desk_delivery_members` (`stripe_subscription`);
--> statement-breakpoint
CREATE TABLE `desk_daily_delivery_outbox` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`member_id` text,
	`contact_id` text NOT NULL,
	`contact_version` integer NOT NULL,
	`edition_id` text,
	`snapshot_hash` text,
	`payload` text NOT NULL,
	`payload_hash` text NOT NULL,
	`created_at` integer NOT NULL,
	`expires_at` integer NOT NULL,
	`state` text NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`next_at` integer NOT NULL,
	`lease` text,
	`provider_id` text,
	`last_error` text,
	FOREIGN KEY (`member_id`) REFERENCES `desk_delivery_members`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`contact_id`) REFERENCES `desk_delivery_contacts`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `desk_daily_delivery_due` ON `desk_daily_delivery_outbox` (`state`,`next_at`);
--> statement-breakpoint
CREATE UNIQUE INDEX `desk_daily_delivery_unique` ON `desk_daily_delivery_outbox` (`kind`,`edition_id`,`contact_id`);
--> statement-breakpoint
CREATE TABLE `desk_delivery_rate` (
	`id` text PRIMARY KEY NOT NULL,
	`hour` integer NOT NULL,
	`attempts` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `desk_delivery_sessions` (
	`token_hash` text PRIMARY KEY NOT NULL,
	`member_id` text NOT NULL,
	`created_at` integer NOT NULL,
	`expires_at` integer NOT NULL,
	FOREIGN KEY (`member_id`) REFERENCES `desk_delivery_members`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `desk_delivery_webhooks` (
	`id` text PRIMARY KEY NOT NULL,
	`type` text NOT NULL,
	`object_id` text NOT NULL,
	`subscription_hint` text,
	`received_at` integer NOT NULL,
	`state` text NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`next_at` integer NOT NULL,
	`lease` text,
	`lease_until` integer,
	`last_error` text
);
--> statement-breakpoint
CREATE INDEX `desk_delivery_webhook_due` ON `desk_delivery_webhooks` (`state`,`next_at`);
