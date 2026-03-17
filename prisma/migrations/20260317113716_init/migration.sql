/*
  Warnings:

  - You are about to drop the column `dateOfBirth` on the `farmers` table. All the data in the column will be lost.
  - You are about to drop the column `profilePhotoUrl` on the `farmers` table. All the data in the column will be lost.
  - You are about to drop the column `alt_number` on the `users` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "farmers" DROP COLUMN "dateOfBirth",
DROP COLUMN "profilePhotoUrl";

-- AlterTable
ALTER TABLE "users" DROP COLUMN "alt_number",
ADD COLUMN     "altNumber" TEXT;
