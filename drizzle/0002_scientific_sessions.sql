CREATE TABLE `scientific_sessions` (
	`id` varchar(128) NOT NULL,
	`eventId` varchar(128) NOT NULL,
	`serial` int NOT NULL DEFAULT 1,
	`title` varchar(500) NOT NULL,
	`status` varchar(64) NOT NULL DEFAULT 'Active',
	`meta` varchar(255) NOT NULL DEFAULT '',
	`note` text NOT NULL,
	`details` longtext NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `scientific_sessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `scientific_sessions_event_id_idx` ON `scientific_sessions` (`eventId`);
