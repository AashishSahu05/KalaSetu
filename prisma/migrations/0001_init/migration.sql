-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('BUYER', 'WHOLESALER', 'ARTISAN', 'ADMIN');

-- CreateEnum
CREATE TYPE "LoyaltyTier" AS ENUM ('STANDARD', 'SILVER', 'GOLD', 'PLATINUM');

-- CreateEnum
CREATE TYPE "VerificationStatus" AS ENUM ('DEMO_SAMPLE', 'PENDING_REVIEW', 'VERIFIED');

-- CreateEnum
CREATE TYPE "StockStatus" AS ENUM ('READY_TO_SHIP', 'MADE_TO_ORDER');

-- CreateEnum
CREATE TYPE "RequestStatus" AS ENUM ('SUBMITTED', 'QUOTED', 'ACCEPTED', 'IN_PRODUCTION', 'QUALITY_CHECK', 'DELIVERED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "RfqStatus" AS ENUM ('OPEN', 'QUOTED', 'AWARDED', 'CLOSED');

-- CreateEnum
CREATE TYPE "QuotationStatus" AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED', 'WITHDRAWN');

-- CreateEnum
CREATE TYPE "OrderType" AS ENUM ('DIRECT_PRODUCT', 'CUSTOM_COMMISSION', 'BULK_RFQ', 'COLLECTIVE_POOL');

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('PENDING_CONFIRMATION', 'CONFIRMED', 'ADVANCE_RECEIVED', 'IN_PRODUCTION', 'QUALITY_INSPECTION', 'DISPATCHED', 'DELIVERED', 'DECLINED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "AdvanceStatus" AS ENUM ('PENDING', 'SANDBOX_ESCROWED', 'RELEASED_TO_ARTISAN');

-- CreateEnum
CREATE TYPE "SettlementStatus" AS ENUM ('UNPAID', 'ADVANCE_PAID', 'SETTLED_SANDBOX');

-- CreateEnum
CREATE TYPE "QualityStatus" AS ENUM ('PENDING', 'PASSED', 'REVISION_REQUESTED');

-- CreateEnum
CREATE TYPE "MilestoneStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED');

-- CreateEnum
CREATE TYPE "PaymentKind" AS ENUM ('SANDBOX_MATERIAL_ADVANCE', 'SANDBOX_FINAL_SETTLEMENT', 'SANDBOX_DIRECT_PURCHASE', 'SANDBOX_DESIGN_ROYALTY');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'BUYER',
    "phone" TEXT,
    "organizationName" TEXT,
    "businessLicenseOrGst" TEXT,
    "wholesalerStatus" TEXT,
    "preferredLang" TEXT NOT NULL DEFAULT 'en',
    "loyaltyTier" "LoyaltyTier" NOT NULL DEFAULT 'STANDARD',
    "loyaltyPoints" INTEGER NOT NULL DEFAULT 0,
    "lifetimeSpendInr" INTEGER NOT NULL DEFAULT 0,
    "completedOrderCount" INTEGER NOT NULL DEFAULT 0,
    "savedCreditLimitSandbox" INTEGER NOT NULL DEFAULT 0,
    "commercialConsentAccepted" BOOLEAN NOT NULL DEFAULT false,
    "privacyConsentAccepted" BOOLEAN NOT NULL DEFAULT false,
    "consentTimestamp" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ArtisanProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "craftSpecialization" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "state" TEXT NOT NULL DEFAULT 'Uttar Pradesh',
    "experienceYears" INTEGER NOT NULL,
    "bio" TEXT NOT NULL,
    "story" TEXT NOT NULL,
    "avatarUrl" TEXT NOT NULL,
    "coverImageUrl" TEXT NOT NULL,
    "materials" TEXT[],
    "customizationCapabilities" TEXT[],
    "acceptsCustomOrders" BOOLEAN NOT NULL DEFAULT true,
    "acceptsBulkOrders" BOOLEAN NOT NULL DEFAULT true,
    "minOrderQuantity" INTEGER NOT NULL DEFAULT 1,
    "monthlyCapacityUnits" INTEGER NOT NULL DEFAULT 100,
    "estimatedLeadDays" INTEGER NOT NULL DEFAULT 14,
    "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'DEMO_SAMPLE',
    "isDemo" BOOLEAN NOT NULL DEFAULT true,
    "businessContactEmail" TEXT,
    "businessContactPhone" TEXT,
    "contactConsentGiven" BOOLEAN NOT NULL DEFAULT false,
    "giStatus" TEXT NOT NULL DEFAULT 'CLUSTER_REGION_UNVERIFIED',
    "giNote" TEXT,
    "fairPriceFloorMinInr" INTEGER,
    "allowCollaborations" BOOLEAN NOT NULL DEFAULT true,
    "doorstepPickupReady" BOOLEAN NOT NULL DEFAULT true,
    "serviceableRegions" TEXT[] DEFAULT ARRAY['Uttar Pradesh', 'Pan-India']::TEXT[],
    "verificationDocUrl" TEXT,
    "commercialConsentAccepted" BOOLEAN NOT NULL DEFAULT false,
    "privacyConsentAccepted" BOOLEAN NOT NULL DEFAULT false,
    "consentTimestamp" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ArtisanProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PortfolioItem" (
    "id" TEXT NOT NULL,
    "artisanId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "craftForm" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "year" INTEGER,
    "isDemo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PortfolioItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Product" (
    "id" TEXT NOT NULL,
    "artisanId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "craftType" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "story" TEXT NOT NULL,
    "priceInr" INTEGER NOT NULL,
    "moq" INTEGER NOT NULL DEFAULT 1,
    "inventoryCount" INTEGER NOT NULL DEFAULT 12,
    "stockStatus" "StockStatus" NOT NULL DEFAULT 'MADE_TO_ORDER',
    "leadTimeDays" INTEGER NOT NULL DEFAULT 10,
    "materials" TEXT[],
    "customizable" BOOLEAN NOT NULL DEFAULT true,
    "imageUrl" TEXT NOT NULL,
    "galleryUrls" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "giClusterTag" TEXT,
    "isWholesaleResale" BOOLEAN NOT NULL DEFAULT false,
    "wholesalerSellerId" TEXT,
    "attributionNote" TEXT,
    "isDemo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WishlistItem" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WishlistItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CartItem" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CartItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Review" (
    "id" TEXT NOT NULL,
    "artisanId" TEXT NOT NULL,
    "authorName" TEXT NOT NULL,
    "organization" TEXT,
    "rating" INTEGER NOT NULL,
    "comment" TEXT NOT NULL,
    "isVerifiedPurchase" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SavedArtisan" (
    "id" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "artisanId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SavedArtisan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CustomRequest" (
    "id" TEXT NOT NULL,
    "requestNumber" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "artisanId" TEXT,
    "title" TEXT NOT NULL,
    "craftType" TEXT NOT NULL,
    "districtPreference" TEXT,
    "description" TEXT NOT NULL,
    "materialPreferences" TEXT NOT NULL,
    "dimensionsOrSpecs" TEXT,
    "quantity" INTEGER NOT NULL,
    "budgetInr" INTEGER NOT NULL,
    "deadlineDate" TIMESTAMP(3),
    "referenceImageUrls" TEXT[],
    "status" "RequestStatus" NOT NULL DEFAULT 'SUBMITTED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CustomRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BulkRfq" (
    "id" TEXT NOT NULL,
    "rfqNumber" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "artisanId" TEXT,
    "organizationName" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "craftCategory" TEXT NOT NULL,
    "districtPreference" TEXT,
    "description" TEXT NOT NULL,
    "materialPreferences" TEXT NOT NULL,
    "rawMaterialSource" TEXT,
    "quantity" INTEGER NOT NULL,
    "targetBudgetInr" INTEGER NOT NULL,
    "deliveryLocation" TEXT NOT NULL,
    "deadlineDate" TIMESTAMP(3),
    "referenceImageUrls" TEXT[],
    "status" "RfqStatus" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BulkRfq_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WholesalerAllocation" (
    "id" TEXT NOT NULL,
    "allocationNumber" TEXT NOT NULL,
    "bulkRfqId" TEXT NOT NULL,
    "artisanId" TEXT NOT NULL,
    "allocatedUnits" INTEGER NOT NULL,
    "reservedCapacityUnits" INTEGER NOT NULL,
    "agreedUnitPriceInr" INTEGER NOT NULL,
    "rawMaterialBatchNote" TEXT,
    "status" TEXT NOT NULL DEFAULT 'RESERVED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WholesalerAllocation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CollectivePool" (
    "id" TEXT NOT NULL,
    "poolCode" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "craftCategory" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "artisanId" TEXT NOT NULL,
    "targetUnits" INTEGER NOT NULL,
    "committedUnits" INTEGER NOT NULL DEFAULT 0,
    "unitPriceTargetInr" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "deadlineDate" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "isDemo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CollectivePool_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CollectivePoolParticipant" (
    "id" TEXT NOT NULL,
    "poolId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "unitsBooked" INTEGER NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CollectivePoolParticipant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SourcingContract" (
    "id" TEXT NOT NULL,
    "contractNumber" TEXT NOT NULL,
    "wholesalerId" TEXT NOT NULL,
    "artisanId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "craftCategory" TEXT NOT NULL,
    "committedMonthlyUnits" INTEGER NOT NULL,
    "agreedUnitPriceInr" INTEGER NOT NULL,
    "platformFeePercent" DOUBLE PRECISION NOT NULL DEFAULT 4.0,
    "exclusivityAllowed" BOOLEAN NOT NULL DEFAULT false,
    "consentConfirmed" BOOLEAN NOT NULL DEFAULT true,
    "termsSummary" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE_SANDBOX',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SourcingContract_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Quotation" (
    "id" TEXT NOT NULL,
    "quoteNumber" TEXT NOT NULL,
    "artisanId" TEXT NOT NULL,
    "customRequestId" TEXT,
    "bulkRfqId" TEXT,
    "unitPriceInr" INTEGER NOT NULL,
    "totalPriceInr" INTEGER NOT NULL,
    "materialAdvancePercent" INTEGER NOT NULL DEFAULT 30,
    "materialAdvanceInr" INTEGER NOT NULL,
    "estimatedLeadDays" INTEGER NOT NULL,
    "materialsBreakdown" TEXT NOT NULL,
    "productionPlan" TEXT NOT NULL,
    "termsNote" TEXT,
    "status" "QuotationStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Quotation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Order" (
    "id" TEXT NOT NULL,
    "orderNumber" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "artisanId" TEXT NOT NULL,
    "orderType" "OrderType" NOT NULL,
    "productId" TEXT,
    "customRequestId" TEXT,
    "bulkRfqId" TEXT,
    "acceptedQuotationId" TEXT,
    "title" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "totalAmountInr" INTEGER NOT NULL,
    "platformFeePercent" DOUBLE PRECISION NOT NULL DEFAULT 5.0,
    "platformFeeInr" INTEGER NOT NULL DEFAULT 0,
    "materialAdvanceInr" INTEGER NOT NULL DEFAULT 0,
    "balanceAmountInr" INTEGER NOT NULL DEFAULT 0,
    "advanceStatus" "AdvanceStatus" NOT NULL DEFAULT 'PENDING',
    "settlementStatus" "SettlementStatus" NOT NULL DEFAULT 'UNPAID',
    "status" "OrderStatus" NOT NULL DEFAULT 'PENDING_CONFIRMATION',
    "qualityInspectionStatus" "QualityStatus" NOT NULL DEFAULT 'PENDING',
    "qualityNotes" TEXT,
    "shippingAddress" TEXT NOT NULL,
    "logisticsSupportNote" TEXT,
    "rawMaterialBatchId" TEXT,
    "idempotencyKey" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductionMilestone" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "stepOrder" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" "MilestoneStatus" NOT NULL DEFAULT 'PENDING',
    "evidenceImageUrl" TEXT,
    "artisanNote" TEXT,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductionMilestone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaymentRecord" (
    "id" TEXT NOT NULL,
    "referenceNumber" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "artisanId" TEXT NOT NULL,
    "paymentKind" "PaymentKind" NOT NULL,
    "amountInr" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "isSandbox" BOOLEAN NOT NULL DEFAULT true,
    "recipientNote" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'RECORDED_SANDBOX',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PaymentRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DigitalCraftPassport" (
    "id" TEXT NOT NULL,
    "passportCode" TEXT NOT NULL,
    "orderId" TEXT,
    "productId" TEXT,
    "artisanId" TEXT NOT NULL,
    "craftName" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "rawMaterialOrigin" TEXT NOT NULL,
    "giStatusNote" TEXT NOT NULL,
    "isOfficialGiCertified" BOOLEAN NOT NULL DEFAULT false,
    "qualityInspectionSummary" TEXT NOT NULL,
    "isDemo" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DigitalCraftPassport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DisputeCase" (
    "id" TEXT NOT NULL,
    "caseNumber" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "raisedById" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "requestedResolution" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "adminResolutionNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DisputeCase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FinancingApplication" (
    "id" TEXT NOT NULL,
    "applicationNumber" TEXT NOT NULL,
    "applicantId" TEXT NOT NULL,
    "applicantRole" "UserRole" NOT NULL,
    "programType" TEXT NOT NULL,
    "amountInr" INTEGER NOT NULL,
    "purpose" TEXT NOT NULL,
    "eligibilityScore" TEXT NOT NULL,
    "isSandbox" BOOLEAN NOT NULL DEFAULT true,
    "status" TEXT NOT NULL DEFAULT 'SANDBOX_SUBMITTED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FinancingApplication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PickupRequest" (
    "id" TEXT NOT NULL,
    "trackingNumber" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "artisanId" TEXT NOT NULL,
    "pickupAddress" TEXT NOT NULL,
    "scheduledDate" TIMESTAMP(3) NOT NULL,
    "packagingSupport" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'SCHEDULED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PickupRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DesignLicense" (
    "id" TEXT NOT NULL,
    "licenseNumber" TEXT NOT NULL,
    "artisanId" TEXT NOT NULL,
    "licenseeId" TEXT NOT NULL,
    "designTitle" TEXT NOT NULL,
    "craftForm" TEXT NOT NULL,
    "royaltyPercent" DOUBLE PRECISION NOT NULL,
    "fixedLicenseFeeInr" INTEGER NOT NULL,
    "accruedRoyaltySandboxInr" INTEGER NOT NULL DEFAULT 0,
    "termsSummary" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE_SANDBOX',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DesignLicense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CraftIntelligenceReport" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "mode" TEXT NOT NULL,
    "imageName" TEXT,
    "craftPrediction" TEXT,
    "districtPrediction" TEXT,
    "confidenceScore" DOUBLE PRECISION,
    "summary" TEXT NOT NULL,
    "visualEvidence" JSONB,
    "qualityFeedback" JSONB,
    "adaptionReasoning" TEXT,
    "disclaimers" TEXT[],
    "rawResponse" JSONB,
    "serviceStatus" TEXT NOT NULL DEFAULT 'LIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CraftIntelligenceReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RawMaterialSupplier" (
    "id" TEXT NOT NULL,
    "supplierCode" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "state" TEXT NOT NULL DEFAULT 'Uttar Pradesh',
    "specialty" TEXT NOT NULL,
    "contactInfo" TEXT NOT NULL,
    "verifiedCluster" BOOLEAN NOT NULL DEFAULT false,
    "isDemo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RawMaterialSupplier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RawMaterialListing" (
    "id" TEXT NOT NULL,
    "supplierId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "materialGrade" TEXT NOT NULL,
    "unit" TEXT NOT NULL,
    "pricePerUnitInr" INTEGER NOT NULL,
    "availableUnits" INTEGER NOT NULL,
    "originRegion" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "isDemo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RawMaterialListing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RawMaterialBatch" (
    "id" TEXT NOT NULL,
    "batchCode" TEXT NOT NULL,
    "listingId" TEXT NOT NULL,
    "buyerUserId" TEXT,
    "quantityUnits" INTEGER NOT NULL,
    "totalCostInr" INTEGER NOT NULL,
    "qualityGrade" TEXT NOT NULL,
    "originTrace" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ALLOCATED_SANDBOX',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RawMaterialBatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KhakaDesign" (
    "id" TEXT NOT NULL,
    "designCode" TEXT NOT NULL,
    "creatorId" TEXT,
    "artisanId" TEXT,
    "title" TEXT NOT NULL,
    "craftTradition" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "motifTheme" TEXT NOT NULL,
    "symmetryType" TEXT NOT NULL,
    "repeatInches" DOUBLE PRECISION NOT NULL DEFAULT 4,
    "primaryColor" TEXT NOT NULL DEFAULT '#163D30',
    "accentColor" TEXT NOT NULL DEFAULT '#C59B45',
    "loomOrToolSpec" TEXT NOT NULL,
    "notes" TEXT,
    "svgBlueprint" TEXT NOT NULL,
    "aiAdvice" TEXT,
    "aiSourceStatus" TEXT NOT NULL DEFAULT 'LOCAL_BLUEPRINT',
    "isDemo" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "KhakaDesign_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VoiceCommerceLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "language" TEXT NOT NULL DEFAULT 'hi-IN',
    "transcript" TEXT NOT NULL,
    "detectedIntent" TEXT NOT NULL,
    "extractedJson" JSONB NOT NULL,
    "actionSummary" TEXT NOT NULL,
    "executionMode" TEXT NOT NULL DEFAULT 'LIVE_DB_ACTION',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VoiceCommerceLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MessagingSession" (
    "id" TEXT NOT NULL,
    "sessionCode" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "artisanId" TEXT,
    "phoneMasked" TEXT NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'hi',
    "transportMode" TEXT NOT NULL DEFAULT 'SANDBOX_WEBHOOK_SIMULATOR',
    "currentMenu" TEXT NOT NULL DEFAULT 'MAIN_MENU',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MessagingSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MessagingMessage" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "direction" TEXT NOT NULL,
    "payloadText" TEXT NOT NULL,
    "dtmfKey" TEXT,
    "intentTag" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MessagingMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProvenanceLedgerEntry" (
    "id" TEXT NOT NULL,
    "passportId" TEXT NOT NULL,
    "blockIndex" INTEGER NOT NULL,
    "eventType" TEXT NOT NULL,
    "actorLabel" TEXT NOT NULL,
    "payloadJson" JSONB NOT NULL,
    "previousHash" TEXT NOT NULL,
    "entryHash" TEXT NOT NULL,
    "anchorNetwork" TEXT NOT NULL DEFAULT 'SHA256_HASH_LEDGER_SANDBOX',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProvenanceLedgerEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "ArtisanProfile_userId_key" ON "ArtisanProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "ArtisanProfile_slug_key" ON "ArtisanProfile"("slug");

-- CreateIndex
CREATE INDEX "ArtisanProfile_district_idx" ON "ArtisanProfile"("district");

-- CreateIndex
CREATE INDEX "ArtisanProfile_craftSpecialization_idx" ON "ArtisanProfile"("craftSpecialization");

-- CreateIndex
CREATE INDEX "ArtisanProfile_verificationStatus_idx" ON "ArtisanProfile"("verificationStatus");

-- CreateIndex
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");

-- CreateIndex
CREATE INDEX "Product_craftType_idx" ON "Product"("craftType");

-- CreateIndex
CREATE INDEX "Product_district_idx" ON "Product"("district");

-- CreateIndex
CREATE UNIQUE INDEX "WishlistItem_userId_productId_key" ON "WishlistItem"("userId", "productId");

-- CreateIndex
CREATE UNIQUE INDEX "CartItem_userId_productId_key" ON "CartItem"("userId", "productId");

-- CreateIndex
CREATE UNIQUE INDEX "SavedArtisan_buyerId_artisanId_key" ON "SavedArtisan"("buyerId", "artisanId");

-- CreateIndex
CREATE UNIQUE INDEX "CustomRequest_requestNumber_key" ON "CustomRequest"("requestNumber");

-- CreateIndex
CREATE UNIQUE INDEX "BulkRfq_rfqNumber_key" ON "BulkRfq"("rfqNumber");

-- CreateIndex
CREATE UNIQUE INDEX "WholesalerAllocation_allocationNumber_key" ON "WholesalerAllocation"("allocationNumber");

-- CreateIndex
CREATE UNIQUE INDEX "CollectivePool_poolCode_key" ON "CollectivePool"("poolCode");

-- CreateIndex
CREATE UNIQUE INDEX "SourcingContract_contractNumber_key" ON "SourcingContract"("contractNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Quotation_quoteNumber_key" ON "Quotation"("quoteNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Order_orderNumber_key" ON "Order"("orderNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Order_customRequestId_key" ON "Order"("customRequestId");

-- CreateIndex
CREATE UNIQUE INDEX "Order_bulkRfqId_key" ON "Order"("bulkRfqId");

-- CreateIndex
CREATE UNIQUE INDEX "Order_acceptedQuotationId_key" ON "Order"("acceptedQuotationId");

-- CreateIndex
CREATE UNIQUE INDEX "Order_idempotencyKey_key" ON "Order"("idempotencyKey");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentRecord_referenceNumber_key" ON "PaymentRecord"("referenceNumber");

-- CreateIndex
CREATE UNIQUE INDEX "DigitalCraftPassport_passportCode_key" ON "DigitalCraftPassport"("passportCode");

-- CreateIndex
CREATE UNIQUE INDEX "DigitalCraftPassport_orderId_key" ON "DigitalCraftPassport"("orderId");

-- CreateIndex
CREATE UNIQUE INDEX "DisputeCase_caseNumber_key" ON "DisputeCase"("caseNumber");

-- CreateIndex
CREATE UNIQUE INDEX "FinancingApplication_applicationNumber_key" ON "FinancingApplication"("applicationNumber");

-- CreateIndex
CREATE UNIQUE INDEX "PickupRequest_trackingNumber_key" ON "PickupRequest"("trackingNumber");

-- CreateIndex
CREATE UNIQUE INDEX "DesignLicense_licenseNumber_key" ON "DesignLicense"("licenseNumber");

-- CreateIndex
CREATE UNIQUE INDEX "RawMaterialSupplier_supplierCode_key" ON "RawMaterialSupplier"("supplierCode");

-- CreateIndex
CREATE UNIQUE INDEX "RawMaterialBatch_batchCode_key" ON "RawMaterialBatch"("batchCode");

-- CreateIndex
CREATE UNIQUE INDEX "KhakaDesign_designCode_key" ON "KhakaDesign"("designCode");

-- CreateIndex
CREATE INDEX "KhakaDesign_craftTradition_idx" ON "KhakaDesign"("craftTradition");

-- CreateIndex
CREATE INDEX "KhakaDesign_district_idx" ON "KhakaDesign"("district");

-- CreateIndex
CREATE UNIQUE INDEX "MessagingSession_sessionCode_key" ON "MessagingSession"("sessionCode");

-- CreateIndex
CREATE UNIQUE INDEX "ProvenanceLedgerEntry_entryHash_key" ON "ProvenanceLedgerEntry"("entryHash");

-- CreateIndex
CREATE INDEX "ProvenanceLedgerEntry_passportId_idx" ON "ProvenanceLedgerEntry"("passportId");

-- CreateIndex
CREATE UNIQUE INDEX "ProvenanceLedgerEntry_passportId_blockIndex_key" ON "ProvenanceLedgerEntry"("passportId", "blockIndex");

-- AddForeignKey
ALTER TABLE "ArtisanProfile" ADD CONSTRAINT "ArtisanProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PortfolioItem" ADD CONSTRAINT "PortfolioItem_artisanId_fkey" FOREIGN KEY ("artisanId") REFERENCES "ArtisanProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_artisanId_fkey" FOREIGN KEY ("artisanId") REFERENCES "ArtisanProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_wholesalerSellerId_fkey" FOREIGN KEY ("wholesalerSellerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WishlistItem" ADD CONSTRAINT "WishlistItem_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WishlistItem" ADD CONSTRAINT "WishlistItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CartItem" ADD CONSTRAINT "CartItem_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CartItem" ADD CONSTRAINT "CartItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_artisanId_fkey" FOREIGN KEY ("artisanId") REFERENCES "ArtisanProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedArtisan" ADD CONSTRAINT "SavedArtisan_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedArtisan" ADD CONSTRAINT "SavedArtisan_artisanId_fkey" FOREIGN KEY ("artisanId") REFERENCES "ArtisanProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomRequest" ADD CONSTRAINT "CustomRequest_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomRequest" ADD CONSTRAINT "CustomRequest_artisanId_fkey" FOREIGN KEY ("artisanId") REFERENCES "ArtisanProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BulkRfq" ADD CONSTRAINT "BulkRfq_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BulkRfq" ADD CONSTRAINT "BulkRfq_artisanId_fkey" FOREIGN KEY ("artisanId") REFERENCES "ArtisanProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WholesalerAllocation" ADD CONSTRAINT "WholesalerAllocation_bulkRfqId_fkey" FOREIGN KEY ("bulkRfqId") REFERENCES "BulkRfq"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WholesalerAllocation" ADD CONSTRAINT "WholesalerAllocation_artisanId_fkey" FOREIGN KEY ("artisanId") REFERENCES "ArtisanProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollectivePool" ADD CONSTRAINT "CollectivePool_artisanId_fkey" FOREIGN KEY ("artisanId") REFERENCES "ArtisanProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollectivePoolParticipant" ADD CONSTRAINT "CollectivePoolParticipant_poolId_fkey" FOREIGN KEY ("poolId") REFERENCES "CollectivePool"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollectivePoolParticipant" ADD CONSTRAINT "CollectivePoolParticipant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SourcingContract" ADD CONSTRAINT "SourcingContract_wholesalerId_fkey" FOREIGN KEY ("wholesalerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SourcingContract" ADD CONSTRAINT "SourcingContract_artisanId_fkey" FOREIGN KEY ("artisanId") REFERENCES "ArtisanProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Quotation" ADD CONSTRAINT "Quotation_artisanId_fkey" FOREIGN KEY ("artisanId") REFERENCES "ArtisanProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Quotation" ADD CONSTRAINT "Quotation_customRequestId_fkey" FOREIGN KEY ("customRequestId") REFERENCES "CustomRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Quotation" ADD CONSTRAINT "Quotation_bulkRfqId_fkey" FOREIGN KEY ("bulkRfqId") REFERENCES "BulkRfq"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_artisanId_fkey" FOREIGN KEY ("artisanId") REFERENCES "ArtisanProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_customRequestId_fkey" FOREIGN KEY ("customRequestId") REFERENCES "CustomRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_bulkRfqId_fkey" FOREIGN KEY ("bulkRfqId") REFERENCES "BulkRfq"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_acceptedQuotationId_fkey" FOREIGN KEY ("acceptedQuotationId") REFERENCES "Quotation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_rawMaterialBatchId_fkey" FOREIGN KEY ("rawMaterialBatchId") REFERENCES "RawMaterialBatch"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductionMilestone" ADD CONSTRAINT "ProductionMilestone_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentRecord" ADD CONSTRAINT "PaymentRecord_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentRecord" ADD CONSTRAINT "PaymentRecord_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentRecord" ADD CONSTRAINT "PaymentRecord_artisanId_fkey" FOREIGN KEY ("artisanId") REFERENCES "ArtisanProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DigitalCraftPassport" ADD CONSTRAINT "DigitalCraftPassport_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DigitalCraftPassport" ADD CONSTRAINT "DigitalCraftPassport_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DigitalCraftPassport" ADD CONSTRAINT "DigitalCraftPassport_artisanId_fkey" FOREIGN KEY ("artisanId") REFERENCES "ArtisanProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DisputeCase" ADD CONSTRAINT "DisputeCase_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DisputeCase" ADD CONSTRAINT "DisputeCase_raisedById_fkey" FOREIGN KEY ("raisedById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FinancingApplication" ADD CONSTRAINT "FinancingApplication_applicantId_fkey" FOREIGN KEY ("applicantId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PickupRequest" ADD CONSTRAINT "PickupRequest_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PickupRequest" ADD CONSTRAINT "PickupRequest_artisanId_fkey" FOREIGN KEY ("artisanId") REFERENCES "ArtisanProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DesignLicense" ADD CONSTRAINT "DesignLicense_artisanId_fkey" FOREIGN KEY ("artisanId") REFERENCES "ArtisanProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DesignLicense" ADD CONSTRAINT "DesignLicense_licenseeId_fkey" FOREIGN KEY ("licenseeId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CraftIntelligenceReport" ADD CONSTRAINT "CraftIntelligenceReport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RawMaterialListing" ADD CONSTRAINT "RawMaterialListing_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "RawMaterialSupplier"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RawMaterialBatch" ADD CONSTRAINT "RawMaterialBatch_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "RawMaterialListing"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KhakaDesign" ADD CONSTRAINT "KhakaDesign_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KhakaDesign" ADD CONSTRAINT "KhakaDesign_artisanId_fkey" FOREIGN KEY ("artisanId") REFERENCES "ArtisanProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VoiceCommerceLog" ADD CONSTRAINT "VoiceCommerceLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MessagingSession" ADD CONSTRAINT "MessagingSession_artisanId_fkey" FOREIGN KEY ("artisanId") REFERENCES "ArtisanProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MessagingMessage" ADD CONSTRAINT "MessagingMessage_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "MessagingSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProvenanceLedgerEntry" ADD CONSTRAINT "ProvenanceLedgerEntry_passportId_fkey" FOREIGN KEY ("passportId") REFERENCES "DigitalCraftPassport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

