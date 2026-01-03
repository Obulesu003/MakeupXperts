-- AlterTable
ALTER TABLE "User" ADD COLUMN     "dateOfBirth" TIMESTAMP(3),
ADD COLUMN     "loyaltyPointsBalance" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "referralCount" INTEGER NOT NULL DEFAULT 0;
