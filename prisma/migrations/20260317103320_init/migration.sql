/*
  Warnings:

  - You are about to drop the column `fullName` on the `Farmer` table. All the data in the column will be lost.
  - Made the column `name` on table `User` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Farmer" DROP COLUMN "fullName";

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "name" SET NOT NULL;
