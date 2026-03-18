/*
  Warnings:

  - Made the column `imageUrls` on table `crop_details` required. This step will fail if there are existing NULL values in that column.
  - Made the column `isActive` on table `users` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "crop_details" ALTER COLUMN "imageUrls" SET NOT NULL;

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "isActive" SET NOT NULL;
