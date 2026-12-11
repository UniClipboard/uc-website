PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_releases` (
	`id` text PRIMARY KEY NOT NULL,
	`product` text DEFAULT 'desktop' NOT NULL,
	`version` text NOT NULL,
	`pub_date` integer NOT NULL,
	`notes_en` text NOT NULL,
	`notes_zh` text NOT NULL,
	`platforms` text NOT NULL,
	`raw_payload` text NOT NULL,
	`manual_override` integer DEFAULT false NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT "releases_product_check" CHECK("__new_releases"."product" in ('desktop', 'android', 'ios')),
	CONSTRAINT "releases_platforms_check" CHECK(json_valid("__new_releases"."platforms")),
	CONSTRAINT "releases_raw_payload_check" CHECK(json_valid("__new_releases"."raw_payload")),
	CONSTRAINT "releases_manual_override_check" CHECK("__new_releases"."manual_override" in (0, 1))
);
--> statement-breakpoint
INSERT INTO `__new_releases`("id", "product", "version", "pub_date", "notes_en", "notes_zh", "platforms", "raw_payload", "manual_override", "created_at", "updated_at") SELECT "id", "product", "version", "pub_date", "notes_en", "notes_zh", "platforms", "raw_payload", "manual_override", "created_at", "updated_at" FROM `releases`;--> statement-breakpoint
DROP TABLE `releases`;--> statement-breakpoint
ALTER TABLE `__new_releases` RENAME TO `releases`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `releases_product_version_idx` ON `releases` (`product`,`version`);--> statement-breakpoint
CREATE INDEX `releases_product_pub_date_idx` ON `releases` (`product`,`pub_date`);