/*
  Warnings:

  - The values [farmer,buyer,trader,logistic,field_officer,admin,super_admin] on the enum `Role` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `isActive` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `isBanned` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `isDelete` on the `users` table. All the data in the column will be lost.
  - You are about to drop the `addresses` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `bank_details` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `buyer_categories` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `buyer_delivery_locations` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `buyer_documents` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `buyers` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `collections` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `crop_details` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `farmer_documents` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `farmers` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `plots` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'BANNED', 'DELETED');

-- CreateEnum
CREATE TYPE "BuyerType" AS ENUM ('RETAILER', 'WHOLESALER', 'EXPORTER', 'PROCESSOR');

-- CreateEnum
CREATE TYPE "DeliveryType" AS ENUM ('PICKUP', 'DELIVERY', 'BOTH');

-- CreateEnum
CREATE TYPE "QualityGrade" AS ENUM ('PREMIUM', 'A', 'B', 'C');

-- CreateEnum
CREATE TYPE "VerificationLevel" AS ENUM ('BASIC', 'KYC_SUBMITTED', 'KYC_VERIFIED', 'TRUSTED');

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('CREATED', 'CONFIRMED', 'IN_PROGRESS', 'READY_FOR_PICKUP', 'SHIPPED', 'DELIVERED', 'COMPLETED', 'CANCELLED', 'DISPUTED');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PARTIAL', 'PAID', 'FAILED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('CASH', 'UPI', 'BANK_TRANSFER', 'CREDIT');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('ORDER_CREATED', 'ORDER_CONFIRMED', 'ORDER_CANCELLED', 'ORDER_COMPLETED', 'PAYMENT_RECEIVED', 'PAYMENT_FAILED', 'SHIPMENT_DISPATCHED', 'SHIPMENT_DELIVERED', 'KYC_APPROVED', 'KYC_REJECTED', 'PRICE_ALERT', 'GENERAL');

-- CreateEnum
CREATE TYPE "ShipmentStatus" AS ENUM ('PENDING', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED', 'RETURNED');

-- CreateEnum
CREATE TYPE "ReviewTargetType" AS ENUM ('FARMER', 'BUYER');

-- CreateEnum
CREATE TYPE "DisputeStatus" AS ENUM ('OPEN', 'UNDER_REVIEW', 'RESOLVED', 'CLOSED');

-- CreateEnum
CREATE TYPE "DisputeReason" AS ENUM ('QUALITY_ISSUE', 'QUANTITY_MISMATCH', 'PAYMENT_DISPUTE', 'DELIVERY_ISSUE', 'FRAUD', 'OTHER');

-- AlterEnum
ALTER TYPE "CropStatus" ADD VALUE 'EXPIRED';

-- AlterEnum
BEGIN;
CREATE TYPE "Role_new" AS ENUM ('FARMER', 'BUYER', 'TRADER', 'LOGISTIC', 'FIELD_OFFICER', 'ADMIN', 'SUPER_ADMIN');
ALTER TABLE "users" ALTER COLUMN "role" TYPE "Role_new" USING ("role"::text::"Role_new");
ALTER TYPE "Role" RENAME TO "Role_old";
ALTER TYPE "Role_new" RENAME TO "Role";
DROP TYPE "Role_old";
COMMIT;

-- DropForeignKey
ALTER TABLE "addresses" DROP CONSTRAINT "addresses_userId_fkey";

-- DropForeignKey
ALTER TABLE "bank_details" DROP CONSTRAINT "bank_details_userId_fkey";

-- DropForeignKey
ALTER TABLE "buyer_categories" DROP CONSTRAINT "buyer_categories_buyerId_fkey";

-- DropForeignKey
ALTER TABLE "buyer_delivery_locations" DROP CONSTRAINT "buyer_delivery_locations_buyerId_fkey";

-- DropForeignKey
ALTER TABLE "buyer_documents" DROP CONSTRAINT "buyer_documents_buyerId_fkey";

-- DropForeignKey
ALTER TABLE "buyers" DROP CONSTRAINT "buyers_userId_fkey";

-- DropForeignKey
ALTER TABLE "collections" DROP CONSTRAINT "collections_buyerId_fkey";

-- DropForeignKey
ALTER TABLE "collections" DROP CONSTRAINT "collections_cropDetailId_fkey";

-- DropForeignKey
ALTER TABLE "collections" DROP CONSTRAINT "collections_farmerId_fkey";

-- DropForeignKey
ALTER TABLE "crop_details" DROP CONSTRAINT "crop_details_farmerId_fkey";

-- DropForeignKey
ALTER TABLE "crop_details" DROP CONSTRAINT "crop_details_plotId_fkey";

-- DropForeignKey
ALTER TABLE "farmer_documents" DROP CONSTRAINT "farmer_documents_farmerId_fkey";

-- DropForeignKey
ALTER TABLE "farmers" DROP CONSTRAINT "farmers_userId_fkey";

-- DropForeignKey
ALTER TABLE "plots" DROP CONSTRAINT "plots_addressId_fkey";

-- DropForeignKey
ALTER TABLE "plots" DROP CONSTRAINT "plots_farmerId_fkey";

-- AlterTable
ALTER TABLE "users" DROP COLUMN "isActive",
DROP COLUMN "isBanned",
DROP COLUMN "isDelete",
ADD COLUMN     "fcmToken" TEXT,
ADD COLUMN     "internalNotes" TEXT,
ADD COLUMN     "lastLoginAt" TIMESTAMP(3),
ADD COLUMN     "preferredLang" TEXT DEFAULT 'hi',
ADD COLUMN     "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE';

-- DropTable
DROP TABLE "addresses";

-- DropTable
DROP TABLE "bank_details";

-- DropTable
DROP TABLE "buyer_categories";

-- DropTable
DROP TABLE "buyer_delivery_locations";

-- DropTable
DROP TABLE "buyer_documents";

-- DropTable
DROP TABLE "buyers";

-- DropTable
DROP TABLE "collections";

-- DropTable
DROP TABLE "crop_details";

-- DropTable
DROP TABLE "farmer_documents";

-- DropTable
DROP TABLE "farmers";

-- DropTable
DROP TABLE "plots";

-- CreateTable
CREATE TABLE "BankDetail" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "bankAccountNumber" TEXT NOT NULL,
    "bankIfscCode" TEXT NOT NULL,
    "bankName" TEXT NOT NULL,
    "accountHolderName" TEXT NOT NULL,
    "upiId" TEXT,
    "bankPassbookUrl" TEXT,
    "bankPassbookType" "DocumentType",
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BankDetail_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Address" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "addressType" "AddressType" NOT NULL DEFAULT 'HOME',
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "addressLine1" TEXT,
    "addressLine2" TEXT,
    "village" TEXT,
    "taluka" TEXT,
    "district" TEXT,
    "state" TEXT,
    "pincode" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Address_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KycDocument" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "documentType" "DocumentType" NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "status" "KycStatus" NOT NULL DEFAULT 'PENDING',
    "reviewedBy" INTEGER,
    "reviewedAt" TIMESTAMP(3),
    "rejectReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "KycDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Farmer" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "gstNumber" TEXT,
    "aadhaarNumber" TEXT,
    "experienceYears" INTEGER,
    "primaryCrops" TEXT[],
    "isProfileComplete" BOOLEAN NOT NULL DEFAULT false,
    "totalEarnings" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "totalOrders" INTEGER NOT NULL DEFAULT 0,
    "rating" DECIMAL(3,2),
    "ratingCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Farmer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FarmDetail" (
    "id" SERIAL NOT NULL,
    "farmerId" INTEGER NOT NULL,
    "farmName" TEXT,
    "areaAcres" DECIMAL(8,2),
    "ownershipType" "OwnershipType" NOT NULL DEFAULT 'OWNED',
    "irrigationType" "IrrigationType" NOT NULL DEFAULT 'RAINFED',
    "soilType" "SoilType",
    "state" TEXT,
    "district" TEXT,
    "village" TEXT,
    "pincode" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "verifiedAt" TIMESTAMP(3),
    "verifiedBy" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FarmDetail_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Buyer" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "contactPersonName" TEXT,
    "contactPersonPhone" TEXT,
    "contactPersonEmail" TEXT,
    "businessName" TEXT,
    "buyerType" "BuyerType",
    "gstNumber" TEXT,
    "panNumber" TEXT,
    "verificationLevel" "VerificationLevel" NOT NULL DEFAULT 'BASIC',
    "preferredCrops" TEXT[],
    "preferredStates" TEXT[],
    "deliveryType" "DeliveryType" NOT NULL DEFAULT 'DELIVERY',
    "pickupAvailable" BOOLEAN NOT NULL DEFAULT false,
    "creditLimit" DECIMAL(12,2),
    "creditUsed" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "totalOrders" INTEGER NOT NULL DEFAULT 0,
    "totalSpent" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "rating" DECIMAL(3,2),
    "ratingCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Buyer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CropDetail" (
    "id" SERIAL NOT NULL,
    "farmerId" INTEGER NOT NULL,
    "farmId" INTEGER,
    "cropName" TEXT NOT NULL,
    "cropVariety" TEXT,
    "season" "Season",
    "sowingDate" TIMESTAMP(3),
    "expectedHarvestDate" TIMESTAMP(3),
    "qualityGrade" "QualityGrade",
    "organicCertified" BOOLEAN NOT NULL DEFAULT false,
    "availableQuantity" DECIMAL(10,2),
    "unit" "Unit" NOT NULL DEFAULT 'QUINTAL',
    "pricePerUnit" DECIMAL(10,2),
    "minimumOrderQty" DECIMAL(10,2),
    "status" "CropStatus" NOT NULL DEFAULT 'AVAILABLE',
    "images" TEXT[],
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CropDetail_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PriceHistory" (
    "id" SERIAL NOT NULL,
    "cropDetailId" INTEGER NOT NULL,
    "pricePerUnit" DECIMAL(10,2) NOT NULL,
    "unit" "Unit" NOT NULL DEFAULT 'QUINTAL',
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "source" TEXT,

    CONSTRAINT "PriceHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Order" (
    "id" SERIAL NOT NULL,
    "farmerId" INTEGER NOT NULL,
    "buyerId" INTEGER NOT NULL,
    "cropDetailId" INTEGER,
    "cropName" TEXT NOT NULL,
    "quantity" DECIMAL(10,2) NOT NULL,
    "unit" "Unit" NOT NULL DEFAULT 'QUINTAL',
    "pricePerUnit" DECIMAL(10,2) NOT NULL,
    "totalAmount" DECIMAL(12,2) NOT NULL,
    "deliveryType" "DeliveryType" NOT NULL DEFAULT 'DELIVERY',
    "deliveryAddressId" INTEGER,
    "status" "OrderStatus" NOT NULL DEFAULT 'CREATED',
    "notes" TEXT,
    "cancellationReason" TEXT,
    "cancelledBy" INTEGER,
    "cancelledAt" TIMESTAMP(3),
    "expectedDeliveryAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Payment" (
    "id" SERIAL NOT NULL,
    "orderId" INTEGER NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "method" "PaymentMethod" NOT NULL,
    "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "transactionId" TEXT,
    "gatewayRef" TEXT,
    "paidAt" TIMESTAMP(3),
    "failureReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Shipment" (
    "id" SERIAL NOT NULL,
    "orderId" INTEGER NOT NULL,
    "farmerId" INTEGER NOT NULL,
    "logisticPartnerId" INTEGER,
    "trackingNumber" TEXT,
    "vehicleNumber" TEXT,
    "status" "ShipmentStatus" NOT NULL DEFAULT 'PENDING',
    "dispatchedAt" TIMESTAMP(3),
    "estimatedArrival" TIMESTAMP(3),
    "deliveredAt" TIMESTAMP(3),
    "proofOfDelivery" TEXT,
    "receiverName" TEXT,
    "receiverPhone" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Shipment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LogisticPartner" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "gstNumber" TEXT,
    "serviceStates" TEXT[],
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "rating" DECIMAL(3,2),
    "ratingCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LogisticPartner_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Collection" (
    "id" SERIAL NOT NULL,
    "farmerId" INTEGER NOT NULL,
    "buyerId" INTEGER,
    "orderId" INTEGER,
    "cropName" TEXT NOT NULL,
    "unit" "Unit" NOT NULL DEFAULT 'QUINTAL',
    "promisedQuantity" DECIMAL(10,2) NOT NULL,
    "receivedQuantity" DECIMAL(10,2),
    "promisedDate" TIMESTAMP(3),
    "receivedDate" TIMESTAMP(3),
    "status" "CollectionStatus" NOT NULL DEFAULT 'PROMISED',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Collection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Review" (
    "id" SERIAL NOT NULL,
    "giverId" INTEGER NOT NULL,
    "targetType" "ReviewTargetType" NOT NULL,
    "farmerId" INTEGER,
    "buyerId" INTEGER,
    "orderId" INTEGER,
    "rating" INTEGER NOT NULL,
    "comment" TEXT,
    "images" TEXT[],
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Dispute" (
    "id" SERIAL NOT NULL,
    "orderId" INTEGER NOT NULL,
    "raisedBy" INTEGER NOT NULL,
    "reason" "DisputeReason" NOT NULL,
    "description" TEXT NOT NULL,
    "evidence" TEXT[],
    "status" "DisputeStatus" NOT NULL DEFAULT 'OPEN',
    "resolvedBy" INTEGER,
    "resolution" TEXT,
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Dispute_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "type" "NotificationType" NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "metadata" JSONB,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FieldOfficerAssignment" (
    "id" SERIAL NOT NULL,
    "fieldOfficerId" INTEGER NOT NULL,
    "farmerId" INTEGER NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "unassignedAt" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,

    CONSTRAINT "FieldOfficerAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BankDetail_userId_idx" ON "BankDetail"("userId");

-- CreateIndex
CREATE INDEX "BankDetail_isPrimary_idx" ON "BankDetail"("isPrimary");

-- CreateIndex
CREATE INDEX "Address_userId_idx" ON "Address"("userId");

-- CreateIndex
CREATE INDEX "Address_district_state_idx" ON "Address"("district", "state");

-- CreateIndex
CREATE INDEX "Address_pincode_idx" ON "Address"("pincode");

-- CreateIndex
CREATE INDEX "KycDocument_userId_idx" ON "KycDocument"("userId");

-- CreateIndex
CREATE INDEX "KycDocument_status_idx" ON "KycDocument"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Farmer_userId_key" ON "Farmer"("userId");

-- CreateIndex
CREATE INDEX "Farmer_rating_idx" ON "Farmer"("rating");

-- CreateIndex
CREATE INDEX "FarmDetail_farmerId_idx" ON "FarmDetail"("farmerId");

-- CreateIndex
CREATE INDEX "FarmDetail_district_state_idx" ON "FarmDetail"("district", "state");

-- CreateIndex
CREATE UNIQUE INDEX "Buyer_userId_key" ON "Buyer"("userId");

-- CreateIndex
CREATE INDEX "Buyer_verificationLevel_idx" ON "Buyer"("verificationLevel");

-- CreateIndex
CREATE INDEX "Buyer_rating_idx" ON "Buyer"("rating");

-- CreateIndex
CREATE INDEX "CropDetail_farmerId_idx" ON "CropDetail"("farmerId");

-- CreateIndex
CREATE INDEX "CropDetail_cropName_idx" ON "CropDetail"("cropName");

-- CreateIndex
CREATE INDEX "CropDetail_status_idx" ON "CropDetail"("status");

-- CreateIndex
CREATE INDEX "CropDetail_qualityGrade_idx" ON "CropDetail"("qualityGrade");

-- CreateIndex
CREATE INDEX "PriceHistory_cropDetailId_idx" ON "PriceHistory"("cropDetailId");

-- CreateIndex
CREATE INDEX "PriceHistory_recordedAt_idx" ON "PriceHistory"("recordedAt");

-- CreateIndex
CREATE INDEX "Order_farmerId_idx" ON "Order"("farmerId");

-- CreateIndex
CREATE INDEX "Order_buyerId_idx" ON "Order"("buyerId");

-- CreateIndex
CREATE INDEX "Order_status_idx" ON "Order"("status");

-- CreateIndex
CREATE INDEX "Order_createdAt_idx" ON "Order"("createdAt");

-- CreateIndex
CREATE INDEX "Payment_orderId_idx" ON "Payment"("orderId");

-- CreateIndex
CREATE INDEX "Payment_status_idx" ON "Payment"("status");

-- CreateIndex
CREATE INDEX "Payment_transactionId_idx" ON "Payment"("transactionId");

-- CreateIndex
CREATE UNIQUE INDEX "Shipment_trackingNumber_key" ON "Shipment"("trackingNumber");

-- CreateIndex
CREATE INDEX "Shipment_orderId_idx" ON "Shipment"("orderId");

-- CreateIndex
CREATE INDEX "Shipment_status_idx" ON "Shipment"("status");

-- CreateIndex
CREATE INDEX "Shipment_trackingNumber_idx" ON "Shipment"("trackingNumber");

-- CreateIndex
CREATE UNIQUE INDEX "LogisticPartner_phone_key" ON "LogisticPartner"("phone");

-- CreateIndex
CREATE INDEX "LogisticPartner_isActive_idx" ON "LogisticPartner"("isActive");

-- CreateIndex
CREATE INDEX "Collection_farmerId_idx" ON "Collection"("farmerId");

-- CreateIndex
CREATE INDEX "Collection_buyerId_idx" ON "Collection"("buyerId");

-- CreateIndex
CREATE INDEX "Collection_status_idx" ON "Collection"("status");

-- CreateIndex
CREATE INDEX "Review_farmerId_idx" ON "Review"("farmerId");

-- CreateIndex
CREATE INDEX "Review_buyerId_idx" ON "Review"("buyerId");

-- CreateIndex
CREATE INDEX "Review_rating_idx" ON "Review"("rating");

-- CreateIndex
CREATE INDEX "Dispute_orderId_idx" ON "Dispute"("orderId");

-- CreateIndex
CREATE INDEX "Dispute_status_idx" ON "Dispute"("status");

-- CreateIndex
CREATE INDEX "Notification_userId_isRead_idx" ON "Notification"("userId", "isRead");

-- CreateIndex
CREATE INDEX "Notification_createdAt_idx" ON "Notification"("createdAt");

-- CreateIndex
CREATE INDEX "FieldOfficerAssignment_fieldOfficerId_idx" ON "FieldOfficerAssignment"("fieldOfficerId");

-- CreateIndex
CREATE INDEX "FieldOfficerAssignment_farmerId_idx" ON "FieldOfficerAssignment"("farmerId");

-- CreateIndex
CREATE INDEX "FieldOfficerAssignment_isActive_idx" ON "FieldOfficerAssignment"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "FieldOfficerAssignment_fieldOfficerId_farmerId_key" ON "FieldOfficerAssignment"("fieldOfficerId", "farmerId");

-- CreateIndex
CREATE INDEX "users_phone_idx" ON "users"("phone");

-- CreateIndex
CREATE INDEX "users_role_idx" ON "users"("role");

-- CreateIndex
CREATE INDEX "users_status_idx" ON "users"("status");

-- AddForeignKey
ALTER TABLE "BankDetail" ADD CONSTRAINT "BankDetail_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Address" ADD CONSTRAINT "Address_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KycDocument" ADD CONSTRAINT "KycDocument_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Farmer" ADD CONSTRAINT "Farmer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FarmDetail" ADD CONSTRAINT "FarmDetail_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "Farmer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Buyer" ADD CONSTRAINT "Buyer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CropDetail" ADD CONSTRAINT "CropDetail_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "Farmer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CropDetail" ADD CONSTRAINT "CropDetail_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "FarmDetail"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PriceHistory" ADD CONSTRAINT "PriceHistory_cropDetailId_fkey" FOREIGN KEY ("cropDetailId") REFERENCES "CropDetail"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "Farmer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "Buyer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_cropDetailId_fkey" FOREIGN KEY ("cropDetailId") REFERENCES "CropDetail"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_deliveryAddressId_fkey" FOREIGN KEY ("deliveryAddressId") REFERENCES "Address"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Shipment" ADD CONSTRAINT "Shipment_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Shipment" ADD CONSTRAINT "Shipment_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "Farmer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Shipment" ADD CONSTRAINT "Shipment_logisticPartnerId_fkey" FOREIGN KEY ("logisticPartnerId") REFERENCES "LogisticPartner"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Collection" ADD CONSTRAINT "Collection_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "Farmer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Collection" ADD CONSTRAINT "Collection_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "Buyer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Collection" ADD CONSTRAINT "Collection_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_giverId_fkey" FOREIGN KEY ("giverId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "Farmer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "Buyer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Dispute" ADD CONSTRAINT "Dispute_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FieldOfficerAssignment" ADD CONSTRAINT "FieldOfficerAssignment_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "Farmer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
