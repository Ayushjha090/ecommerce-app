-- AlterTable
ALTER TABLE `categories`
    CHANGE COLUMN `image_key` `image_url` VARCHAR(191) NULL,
    ADD COLUMN `status` ENUM('ACTIVE', 'INACTIVE', 'DRAFT') NOT NULL DEFAULT 'DRAFT';
