-- CreateEnum
CREATE TYPE "Role" AS ENUM ('farmer', 'buyer');

-- CreateEnum
CREATE TYPE "AddressType" AS ENUM ('HOME', 'FARM', 'WAREHOUSE', 'OFFICE', 'OTHER');

-- CreateEnum
CREATE TYPE "Season" AS ENUM ('KHARIF', 'RABI', 'ZAID', 'PERENNIAL');

-- CreateEnum
CREATE TYPE "CropStatus" AS ENUM ('UPCOMING', 'GROWING', 'READY', 'AVAILABLE', 'RESERVED', 'SOLD');

-- CreateEnum
CREATE TYPE "OwnershipType" AS ENUM ('OWNED', 'LEASED', 'RENTED', 'SHARED');

-- CreateEnum
CREATE TYPE "IrrigationType" AS ENUM ('RAINFED', 'CANAL', 'TUBE_WELL', 'DRIP', 'SPRINKLER', 'POND');

-- CreateEnum
CREATE TYPE "SoilType" AS ENUM ('ALLUVIAL', 'BLACK', 'RED', 'LATERITE', 'DESERT', 'MOUNTAIN', 'OTHER');

-- CreateEnum
CREATE TYPE "CollectionStatus" AS ENUM ('PROMISED', 'PENDING', 'RECEIVED', 'PARTIAL', 'CANCELLED');

-- CreateEnum
CREATE TYPE "Unit" AS ENUM ('KG', 'QUINTAL', 'TON', 'GRAM', 'LITRE', 'PIECE', 'DOZEN', 'BAG');

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "phone" TEXT NOT NULL,
    "firstName" TEXT,
    "lastName" TEXT,
    "email" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "role" "Role",
    "otp" TEXT,
    "otpExpiry" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Address" (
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

    CONSTRAINT "Address_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Farmer" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "fullName" TEXT,
    "dateOfBirth" TIMESTAMP(3),
    "profilePhotoUrl" TEXT,
    "bankAccountNumber" TEXT,
    "bankIfscCode" TEXT,
    "upiId" TEXT,
    "isProfileComplete" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Farmer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Buyer" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "businessName" TEXT,
    "gstNumber" TEXT,
    "panNumber" TEXT,
    "bankAccountNumber" TEXT,
    "upiId" TEXT,
    "isProfileComplete" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Buyer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Plot" (
    "id" SERIAL NOT NULL,
    "farmerId" INTEGER NOT NULL,
    "addressId" INTEGER,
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

    CONSTRAINT "Plot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CropDetail" (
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

    CONSTRAINT "CropDetail_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Collection" (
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

    CONSTRAINT "Collection_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_phone_key" ON "User"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Farmer_userId_key" ON "Farmer"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Buyer_userId_key" ON "Buyer"("userId");

-- AddForeignKey
ALTER TABLE "Address" ADD CONSTRAINT "Address_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Farmer" ADD CONSTRAINT "Farmer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Buyer" ADD CONSTRAINT "Buyer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Plot" ADD CONSTRAINT "Plot_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "Farmer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Plot" ADD CONSTRAINT "Plot_addressId_fkey" FOREIGN KEY ("addressId") REFERENCES "Address"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CropDetail" ADD CONSTRAINT "CropDetail_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "Farmer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CropDetail" ADD CONSTRAINT "CropDetail_plotId_fkey" FOREIGN KEY ("plotId") REFERENCES "Plot"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Collection" ADD CONSTRAINT "Collection_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "Farmer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Collection" ADD CONSTRAINT "Collection_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "Buyer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Collection" ADD CONSTRAINT "Collection_cropDetailId_fkey" FOREIGN KEY ("cropDetailId") REFERENCES "CropDetail"("id") ON DELETE SET NULL ON UPDATE CASCADE;
