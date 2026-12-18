CREATE TABLE `media_partners` (
	`id` varchar(128) NOT NULL,
	`eventId` varchar(128) NOT NULL,
	`serial` int NOT NULL DEFAULT 1,
	`name` varchar(500) NOT NULL,
	`logoUrl` longtext NOT NULL,
	`websiteUrl` varchar(2000) NOT NULL DEFAULT '',
	`status` varchar(64) NOT NULL DEFAULT 'Published',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `media_partners_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `media_partners_event_id_idx` ON `media_partners` (`eventId`);
