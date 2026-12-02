CREATE TABLE `desk_score_pilot` (
	`id` text PRIMARY KEY NOT NULL,
	`due_at` integer DEFAULT 0 NOT NULL,
	`payload` text DEFAULT '{}' NOT NULL
);
