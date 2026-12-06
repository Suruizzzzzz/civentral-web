-- Migration: Add Google OAuth & temporary login cooldown support to citizen_users ONLY
-- Run this migration ONCE against the civentral database before deploying gateway.php.
-- Compatible with MySQL 8.0+ and MariaDB.
-- IMPORTANT: Do NOT alter `users` (which is strictly for Civentral employees/admins).

ALTER TABLE `citizen_users`
  MODIFY COLUMN `password` varchar(255) NULL DEFAULT NULL,
  ADD COLUMN `google_sub` varchar(255) NULL DEFAULT NULL AFTER `password`,
  ADD COLUMN `auth_provider` enum('local','google','both') NOT NULL DEFAULT 'local' AFTER `google_sub`,
  ADD COLUMN `locked_until` datetime NULL DEFAULT NULL AFTER `failed_attempts`,
  ADD UNIQUE KEY `uq_citizen_google_sub` (`google_sub`);
