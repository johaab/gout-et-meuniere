CREATE TABLE `critic` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`email` text NOT NULL,
	`nickname` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `critic_email_unique` ON `critic` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `critic_nickname_unique` ON `critic` (`nickname`);--> statement-breakpoint
CREATE TABLE `destiny_answer` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`label` text NOT NULL,
	`position` integer NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `destiny_answer_label_unique` ON `destiny_answer` (`label`);--> statement-breakpoint
CREATE TABLE `rating` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`visit_id` integer NOT NULL,
	`critic_id` integer NOT NULL,
	`fish` integer NOT NULL,
	`fries` integer,
	`sides` integer NOT NULL,
	`quantity` integer NOT NULL,
	`value` integer NOT NULL,
	`service` integer NOT NULL,
	`fillet_count` integer,
	`would_return` text NOT NULL,
	`comment` text,
	`destiny_id` integer,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`visit_id`) REFERENCES `visit`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`critic_id`) REFERENCES `critic`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`destiny_id`) REFERENCES `destiny_answer`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "fish_range" CHECK(fish IS NULL OR fish BETWEEN 1 AND 5),
	CONSTRAINT "fries_range" CHECK(fries IS NULL OR fries BETWEEN 1 AND 5),
	CONSTRAINT "sides_range" CHECK(sides IS NULL OR sides BETWEEN 1 AND 5),
	CONSTRAINT "quantity_range" CHECK(quantity IS NULL OR quantity BETWEEN 1 AND 5),
	CONSTRAINT "value_range" CHECK(value IS NULL OR value BETWEEN 1 AND 5),
	CONSTRAINT "service_range" CHECK(service IS NULL OR service BETWEEN 1 AND 5)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `rating_visit_id_critic_id_unique` ON `rating` (`visit_id`,`critic_id`);--> statement-breakpoint
CREATE TABLE `restaurant` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`address` text,
	`website` text,
	`lat` real,
	`lng` real,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `visit` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`restaurant_id` integer NOT NULL,
	`date` text NOT NULL,
	`price_chf` real,
	`perch_origin` text,
	`preparation` text,
	`preparation_other` text,
	`fish_sauce` text,
	`fish_sauce_other` text,
	`dip_sauces` text,
	`dip_sauces_other` text,
	`sides` text,
	`sides_other` text,
	`starter` text,
	`starter_other` text,
	`status` text DEFAULT 'draft' NOT NULL,
	`created_by` integer NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`restaurant_id`) REFERENCES `restaurant`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`created_by`) REFERENCES `critic`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `visit_attendee` (
	`visit_id` integer NOT NULL,
	`critic_id` integer NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	PRIMARY KEY(`visit_id`, `critic_id`),
	FOREIGN KEY (`visit_id`) REFERENCES `visit`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`critic_id`) REFERENCES `critic`(`id`) ON UPDATE no action ON DELETE no action
);
