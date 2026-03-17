/*
  Warnings:

  - You are about to drop the `Address` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Buyer` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Collection` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `CropDetail` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Farmer` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Plot` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `User` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "KycStatus" AS ENUM ('PENDING', 'SUBMITTED', 'VERIFIED', 'REJECTED');

-- CreateEnum
CREATE TYPE "DocumentType" AS ENUM ('AADHAAR_FRONT', 'AADHAAR_BACK', 'VOTER_ID_FRONT', 'VOTER_ID_BACK', 'LAND_RECORD', 'BANK_PASSBOOK', 'PROFILE_PHOTO', 'FARM_PHOTO', 'QR_CODE', 'GST_CERTIFICATE', 'PAN_CARD', 'BUSINESS_LICENSE', 'TRADE_LICENSE', 'CANCELLED_CHEQUE', 'SHOP_PHOTO', 'OTHER');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "Role" ADD VALUE 'trader';
ALTER TYPE "Role" ADD VALUE 'logistic';
ALTER TYPE "Role" ADD VALUE 'field_officer';
ALTER TYPE "Role" ADD VALUE 'admin';
ALTER TYPE "Role" ADD VALUE 'super_admin';

-- DropForeignKey
ALTER TABLE "Address" DROP CONSTRAINT "Address_userId_fkey";

-- DropForeignKey
ALTER TABLE "Buyer" DROP CONSTRAINT "Buyer_userId_fkey";

-- DropForeignKey
ALTER TABLE "Collection" DROP CONSTRAINT "Collection_buyerId_fkey";

-- DropForeignKey
ALTER TABLE "Collection" DROP CONSTRAINT "Collection_cropDetailId_fkey";

-- DropForeignKey
ALTER TABLE "Collection" DROP CONSTRAINT "Collection_farmerId_fkey";

-- DropForeignKey
ALTER TABLE "CropDetail" DROP CONSTRAINT "CropDetail_farmerId_fkey";

-- DropForeignKey
ALTER TABLE "CropDetail" DROP CONSTRAINT "CropDetail_plotId_fkey";

-- DropForeignKey
ALTER TABLE "Farmer" DROP CONSTRAINT "Farmer_userId_fkey";

-- DropForeignKey
ALTER TABLE "Plot" DROP CONSTRAINT "Plot_addressId_fkey";

-- DropForeignKey
ALTER TABLE "Plot" DROP CONSTRAINT "Plot_farmerId_fkey";

-- DropTable
DROP TABLE "Address";

-- DropTable
DROP TABLE "Buyer";

-- DropTable
DROP TABLE "Collection";

-- DropTable
DROP TABLE "CropDetail";

-- DropTable
DROP TABLE "Farmer";

-- DropTable
DROP TABLE "Plot";

-- DropTable
DROP TABLE "User";

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "phone" TEXT NOT NULL,
    "alt_number" TEXT,
    "name" TEXT NOT NULL,
    "dateOfBirth" TIMESTAMP(3),
    "profilePhotoUrl" TEXT,
    "email" TEXT,
    "isBanned" BOOLEAN NOT NULL DEFAULT false,
    "warningCount" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "verifiedAt" TIMESTAMP(3),
    "verifiedBy" INTEGER,
    "remarks" TEXT,
    "role" "Role",
    "otp" TEXT,
    "otpExpiry" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bank_details" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "bankAccountNumber" TEXT NOT NULL,
    "bankIfscCode" TEXT NOT NULL,
    "bankName" TEXT,
    "accountHolderName" TEXT,
    "upiId" TEXT,
    "bankPassbookUrl" TEXT,
    "bankPassbookType" "DocumentType",
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bank_details_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "addresses" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "addressType" "AddressType" NOT NULL DEFAULT 'HOME',
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "addressLine1" TEXT,
    "addressLine2" TEXT,
    "landmark" TEXT,
    "village" TEXT,
    "tehsil" TEXT,
    "district" TEXT,
    "state" TEXT,
    "pincode" TEXT,
    "country" TEXT DEFAULT 'India',
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "addresses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farmers" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "gstNumber" TEXT,
    "aadhaarNumber" TEXT,
    "dateOfBirth" TIMESTAMP(3),
    "profilePhotoUrl" TEXT,
    "bankAccountNumber" TEXT,
    "bankIfscCode" TEXT,
    "upiId" TEXT,
    "isProfileComplete" BOOLEAN NOT NULL DEFAULT false,
    "suspendedUntil" TIMESTAMP(3),
    "defaultCount" INTEGER NOT NULL DEFAULT 0,
    "fieldOfficerId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "farmers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farmer_documents" (
    "id" SERIAL NOT NULL,
    "farmerId" INTEGER NOT NULL,
    "documentType" "DocumentType",
    "documentUrl" TEXT,
    "documentNumber" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "verifiedAt" TIMESTAMP(3),
    "verifiedBy" INTEGER,
    "remarks" TEXT,
    "fileName" TEXT,
    "fileSize" INTEGER,
    "mimeType" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "farmer_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "buyers" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "contactPersonName" TEXT,
    "contactPersonPhone" TEXT,
    "businessName" TEXT,
    "licenseNumber" TEXT,
    "gstNumber" TEXT,
    "aadhaarNumber" TEXT,
    "isProfileComplete" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isBanned" BOOLEAN NOT NULL DEFAULT false,
    "rating" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "buyers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "buyer_documents" (
    "id" SERIAL NOT NULL,
    "buyerId" INTEGER NOT NULL,
    "documentType" "DocumentType",
    "documentUrl" TEXT,
    "documentNumber" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "verifiedAt" TIMESTAMP(3),
    "verifiedBy" INTEGER,
    "remarks" TEXT,
    "fileName" TEXT,
    "fileSize" INTEGER,
    "mimeType" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "buyer_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "buyer_categories" (
    "id" SERIAL NOT NULL,
    "buyerId" INTEGER NOT NULL,
    "categoryName" TEXT NOT NULL,
    "subCategory" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "buyer_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "buyer_delivery_locations" (
    "id" SERIAL NOT NULL,
    "buyerId" INTEGER NOT NULL,
    "addressLine1" TEXT,
    "addressLine2" TEXT,
    "city" TEXT,
    "district" TEXT,
    "state" TEXT,
    "pincode" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "buyer_delivery_locations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plots" (
    "id" SERIAL NOT NULL,
    "farmerId" INTEGER NOT NULL,
    "addressId" INTEGER,
    "landRecordNumber" TEXT,
    "landRecordFetched" BOOLEAN NOT NULL DEFAULT false,
    "landRecordData" JSONB,
    "plotName" TEXT,
    "khasraNumber" TEXT,
    "surveyNumber" TEXT,
    "areaBigha" DOUBLE PRECISION,
    "areaAcres" DOUBLE PRECISION,
    "areaHectares" DOUBLE PRECISION,
    "village" TEXT,
    "district" TEXT,
    "state" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "soilType" "SoilType",
    "irrigationType" "IrrigationType",
    "ownershipType" "OwnershipType" NOT NULL DEFAULT 'OWNED',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "plots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crop_details" (
    "id" SERIAL NOT NULL,
    "farmerId" INTEGER NOT NULL,
    "plotId" INTEGER,
    "cropName" TEXT NOT NULL,
    "variety" TEXT,
    "season" "Season",
    "totalHarvest" DECIMAL(10,2),
    "availableQuantity" DECIMAL(10,2),
    "unit" "Unit" NOT NULL DEFAULT 'QUINTAL',
    "pricePerUnit" DECIMAL(10,2),
    "minimumPrice" DECIMAL(10,2),
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "sowingDate" TIMESTAMP(3),
    "harvestDate" TIMESTAMP(3),
    "listedAt" TIMESTAMP(3),
    "status" "CropStatus" NOT NULL DEFAULT 'UPCOMING',
    "imageUrls" JSONB DEFAULT '[]',
    "notes" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "crop_details_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "collections" (
    "id" SERIAL NOT NULL,
    "farmerId" INTEGER NOT NULL,
    "buyerId" INTEGER,
    "cropDetailId" INTEGER,
    "cropName" TEXT NOT NULL,
    "promisedQuantity" DECIMAL(10,2) NOT NULL,
    "pendingQuantity" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "receivedQuantity" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "unit" "Unit" NOT NULL DEFAULT 'QUINTAL',
    "agreedPricePerUnit" DECIMAL(10,2),
    "totalValue" DECIMAL(12,2),
    "paidAmount" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "status" "CollectionStatus" NOT NULL DEFAULT 'PROMISED',
    "promisedDate" TIMESTAMP(3),
    "scheduledDate" TIMESTAMP(3),
    "receivedDate" TIMESTAMP(3),
    "dueDate" TIMESTAMP(3),
    "notes" TEXT,
    "internalNotes" TEXT,
    "createdBy" INTEGER,
    "updatedBy" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "collections_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_phone_key" ON "users"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "bank_details_userId_idx" ON "bank_details"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "farmers_userId_key" ON "farmers"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "farmer_documents_documentNumber_key" ON "farmer_documents"("documentNumber");

-- CreateIndex
CREATE INDEX "farmer_documents_farmerId_idx" ON "farmer_documents"("farmerId");

-- CreateIndex
CREATE INDEX "farmer_documents_documentType_idx" ON "farmer_documents"("documentType");

-- CreateIndex
CREATE UNIQUE INDEX "buyers_userId_key" ON "buyers"("userId");

-- CreateIndex
CREATE INDEX "buyer_documents_buyerId_idx" ON "buyer_documents"("buyerId");

-- CreateIndex
CREATE INDEX "buyer_documents_documentType_idx" ON "buyer_documents"("documentType");

-- CreateIndex
CREATE INDEX "buyer_categories_buyerId_idx" ON "buyer_categories"("buyerId");

-- CreateIndex
CREATE INDEX "buyer_delivery_locations_buyerId_idx" ON "buyer_delivery_locations"("buyerId");

-- CreateIndex
CREATE INDEX "plots_farmerId_idx" ON "plots"("farmerId");

-- CreateIndex
CREATE INDEX "crop_details_farmerId_idx" ON "crop_details"("farmerId");

-- CreateIndex
CREATE INDEX "crop_details_status_idx" ON "crop_details"("status");

-- CreateIndex
CREATE INDEX "collections_farmerId_idx" ON "collections"("farmerId");

-- CreateIndex
CREATE INDEX "collections_buyerId_idx" ON "collections"("buyerId");

-- CreateIndex
CREATE INDEX "collections_status_idx" ON "collections"("status");

-- AddForeignKey
ALTER TABLE "bank_details" ADD CONSTRAINT "bank_details_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "addresses" ADD CONSTRAINT "addresses_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farmers" ADD CONSTRAINT "farmers_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "farmer_documents" ADD CONSTRAINT "farmer_documents_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "farmers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "buyers" ADD CONSTRAINT "buyers_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "buyer_documents" ADD CONSTRAINT "buyer_documents_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "buyers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "buyer_categories" ADD CONSTRAINT "buyer_categories_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "buyers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "buyer_delivery_locations" ADD CONSTRAINT "buyer_delivery_locations_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "buyers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plots" ADD CONSTRAINT "plots_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "farmers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plots" ADD CONSTRAINT "plots_addressId_fkey" FOREIGN KEY ("addressId") REFERENCES "addresses"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crop_details" ADD CONSTRAINT "crop_details_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "farmers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crop_details" ADD CONSTRAINT "crop_details_plotId_fkey" FOREIGN KEY ("plotId") REFERENCES "plots"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collections" ADD CONSTRAINT "collections_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "farmers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collections" ADD CONSTRAINT "collections_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "buyers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collections" ADD CONSTRAINT "collections_cropDetailId_fkey" FOREIGN KEY ("cropDetailId") REFERENCES "crop_details"("id") ON DELETE SET NULL ON UPDATE CASCADE;
