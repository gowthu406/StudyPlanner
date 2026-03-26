CREATE TABLE `pomodoro_sessions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`userId` integer NOT NULL,
	`taskId` integer,
	`subjectId` integer,
	`workMinutes` integer DEFAULT 25 NOT NULL,
	`breakMinutes` integer DEFAULT 5 NOT NULL,
	`sessionsCompleted` integer DEFAULT 0 NOT NULL,
	`totalFocusMinutes` integer DEFAULT 0 NOT NULL,
	`date` integer DEFAULT '"2026-03-26T08:19:48.624Z"' NOT NULL,
	`createdAt` integer DEFAULT '"2026-03-26T08:19:48.624Z"' NOT NULL,
	`updatedAt` integer DEFAULT '"2026-03-26T08:19:48.624Z"' NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`taskId`) REFERENCES `tasks`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`subjectId`) REFERENCES `subjects`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE TABLE `reminders` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`userId` integer NOT NULL,
	`taskId` integer,
	`type` text DEFAULT 'task' NOT NULL,
	`title` text NOT NULL,
	`message` text,
	`reminderTime` integer NOT NULL,
	`sent` integer DEFAULT false NOT NULL,
	`sentAt` integer,
	`createdAt` integer DEFAULT '"2026-03-26T08:19:48.624Z"' NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`taskId`) REFERENCES `tasks`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `subjects` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`userId` integer NOT NULL,
	`name` text NOT NULL,
	`color` text DEFAULT '#6366f1' NOT NULL,
	`credits` integer DEFAULT 3,
	`instructor` text,
	`notes` text,
	`createdAt` integer DEFAULT '"2026-03-26T08:19:48.622Z"' NOT NULL,
	`updatedAt` integer DEFAULT '"2026-03-26T08:19:48.622Z"' NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `tasks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`userId` integer NOT NULL,
	`subjectId` integer NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`priority` text DEFAULT 'medium' NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`deadline` integer,
	`estimatedMinutes` integer DEFAULT 60,
	`scheduledDate` integer,
	`isCompleted` integer DEFAULT false NOT NULL,
	`completedAt` integer,
	`createdAt` integer DEFAULT '"2026-03-26T08:19:48.623Z"' NOT NULL,
	`updatedAt` integer DEFAULT '"2026-03-26T08:19:48.623Z"' NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`subjectId`) REFERENCES `subjects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `user_preferences` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`userId` integer NOT NULL,
	`workMinutes` integer DEFAULT 25 NOT NULL,
	`breakMinutes` integer DEFAULT 5 NOT NULL,
	`longBreakMinutes` integer DEFAULT 15 NOT NULL,
	`dailyGoalMinutes` integer DEFAULT 120 NOT NULL,
	`darkMode` integer DEFAULT false NOT NULL,
	`emailNotifications` integer DEFAULT true NOT NULL,
	`inAppNotifications` integer DEFAULT true NOT NULL,
	`theme` text DEFAULT 'light' NOT NULL,
	`createdAt` integer DEFAULT '"2026-03-26T08:19:48.624Z"' NOT NULL,
	`updatedAt` integer DEFAULT '"2026-03-26T08:19:48.624Z"' NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_preferences_userId_unique` ON `user_preferences` (`userId`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`openId` text NOT NULL,
	`name` text,
	`email` text,
	`loginMethod` text,
	`role` text DEFAULT 'user' NOT NULL,
	`createdAt` integer DEFAULT '"2026-03-26T08:19:48.621Z"' NOT NULL,
	`updatedAt` integer DEFAULT '"2026-03-26T08:19:48.621Z"' NOT NULL,
	`lastSignedIn` integer DEFAULT '"2026-03-26T08:19:48.621Z"' NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_openId_unique` ON `users` (`openId`);