PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_rating` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`visit_id` integer NOT NULL,
	`member_id` integer NOT NULL,
	`fish` integer NOT NULL,
	`fries` integer,
	`sides` integer NOT NULL,
	`quantity` integer NOT NULL,
	`service` integer NOT NULL,
	`fillet_count` integer,
	`would_return` text NOT NULL,
	`comment` text,
	`destiny_id` integer,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`visit_id`) REFERENCES `visit`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`member_id`) REFERENCES `member`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`destiny_id`) REFERENCES `destiny_answer`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "fish_range" CHECK(fish IS NULL OR fish BETWEEN 1 AND 5),
	CONSTRAINT "fries_range" CHECK(fries IS NULL OR fries BETWEEN 1 AND 5),
	CONSTRAINT "sides_range" CHECK(sides IS NULL OR sides BETWEEN 1 AND 5),
	CONSTRAINT "quantity_range" CHECK(quantity IS NULL OR quantity BETWEEN 1 AND 5),
	CONSTRAINT "service_range" CHECK(service IS NULL OR service BETWEEN 1 AND 5)
);
--> statement-breakpoint
INSERT INTO `__new_rating`("id", "visit_id", "member_id", "fish", "fries", "sides", "quantity", "service", "fillet_count", "would_return", "comment", "destiny_id", "created_at", "updated_at") SELECT "id", "visit_id", "member_id", "fish", "fries", "sides", "quantity", "service", "fillet_count", "would_return", "comment", "destiny_id", "created_at", "updated_at" FROM `rating`;--> statement-breakpoint
DROP TABLE `rating`;--> statement-breakpoint
ALTER TABLE `__new_rating` RENAME TO `rating`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `rating_visit_id_member_id_unique` ON `rating` (`visit_id`,`member_id`);