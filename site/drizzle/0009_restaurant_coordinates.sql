ALTER TABLE `restaurant` ADD `lat` real;--> statement-breakpoint
ALTER TABLE `restaurant` ADD `lng` real;--> statement-breakpoint
ALTER TABLE `restaurant` ADD `unplaced` integer DEFAULT false NOT NULL;