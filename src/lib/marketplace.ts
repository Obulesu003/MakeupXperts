// Loyalty Points Marketplace System

import { prisma } from "@/lib/prisma";
import { getLoyaltyPointsBalance } from "./analytics";
import { generateDiscountCode } from "./loyalty";

// ============================================
// PREDEFINED MARKETPLACE ITEMS
// ============================================

export const MARKETPLACE_ITEMS = [
  {
    name: "₹100 Discount Voucher",
    description: "Get ₹100 off on your next booking (Min. ₹500)",
    pointsCost: 100,
    cashValue: 100,
    itemType: "DISCOUNT_VOUCHER",
    itemDetails: JSON.stringify({ discountValue: 100, minBooking: 500 }),
    expiryDays: 30,
  },
  {
    name: "₹500 Discount Voucher",
    description: "Get ₹500 off on your next booking (Min. ₹2000)",
    pointsCost: 500,
    cashValue: 500,
    itemType: "DISCOUNT_VOUCHER",
    itemDetails: JSON.stringify({ discountValue: 500, minBooking: 2000 }),
    expiryDays: 60,
  },
  {
    name: "₹1000 Discount Voucher",
    description: "Get ₹1000 off on your next booking (Min. ₹5000)",
    pointsCost: 1000,
    cashValue: 1000,
    itemType: "DISCOUNT_VOUCHER",
    itemDetails: JSON.stringify({ discountValue: 1000, minBooking: 5000 }),
    minTier: "SILVER",
    expiryDays: 90,
  },
  {
    name: "Free Party Makeup",
    description: "Complimentary party makeup session",
    pointsCost: 800,
    cashValue: 1500,
    itemType: "FREE_SERVICE",
    itemDetails: JSON.stringify({ serviceType: "Party Makeup" }),
    minTier: "SILVER",
    expiryDays: 45,
  },
  {
    name: "Free Bridal Trial",
    description: "Complimentary bridal makeup trial session",
    pointsCost: 1500,
    cashValue: 3000,
    itemType: "FREE_SERVICE",
    itemDetails: JSON.stringify({ serviceType: "Bridal Trial" }),
    minTier: "GOLD",
    expiryDays: 60,
  },
  {
    name: "1-Month Gold Tier Upgrade",
    description: "Enjoy Gold tier benefits for 30 days",
    pointsCost: 2000,
    cashValue: 5000,
    itemType: "TIER_UPGRADE",
    itemDetails: JSON.stringify({ tier: "GOLD", duration: 30 }),
    minTier: "SILVER",
    expiryDays: 7,
  },
  {
    name: "Donate to Beauty for All",
    description: "Support underprivileged women with beauty services",
    pointsCost: 500,
    cashValue: 500,
    itemType: "CHARITY",
    itemDetails: JSON.stringify({ charity: "Beauty for All Foundation" }),
    expiryDays: 365,
  },
  {
    name: "₹2000 Gift Card",
    description: "Gift card for friends and family",
    pointsCost: 2000,
    cashValue: 2000,
    itemType: "GIFT_CARD",
    itemDetails: JSON.stringify({ value: 2000 }),
    minTier: "GOLD",
    expiryDays: 180,
  },
  {
    name: "VIP Beauty Workshop Access",
    description: "Access to exclusive online makeup masterclass",
    pointsCost: 2500,
    cashValue: 3000,
    itemType: "PRODUCT",
    itemDetails: JSON.stringify({ productType: "Workshop Ticket" }),
    minTier: "SILVER",
    expiryDays: 90,
  },
  {
    name: "Luxury Beauty Kit",
    description: "Curated set of premium makeup samples",
    pointsCost: 3500,
    cashValue: 4000,
    itemType: "PRODUCT",
    itemDetails: JSON.stringify({ productType: "Beauty Kit" }),
    minTier: "GOLD",
    expiryDays: 180,
  },
  {
    name: "Personal Stylist Consultation",
    description: "1-hour virtual session with a fashion expert",
    pointsCost: 4000,
    cashValue: 5000,
    itemType: "FREE_SERVICE",
    itemDetails: JSON.stringify({ serviceType: "Stylist Consultation" }),
    minTier: "PLATINUM",
    expiryDays: 180,
  },
  {
    name: "Sponsor a Bride",
    description: "Help fund bridal makeup for an underprivileged bride",
    pointsCost: 5000,
    cashValue: 5000,
    itemType: "CHARITY",
    itemDetails: JSON.stringify({ charity: "Beauty for All Foundation - Bridal Fund" }),
    expiryDays: 365,
  },
];

// ============================================
// INITIALIZE MARKETPLACE ITEMS
// ============================================

export async function initializeMarketplace() {
  try {
    for (const item of MARKETPLACE_ITEMS) {
      await prisma.marketplaceItem.upsert({
        where: { id: item.name }, // Using name as unique identifier
        update: item,
        create: item,
      });
    }
    return { success: true, count: MARKETPLACE_ITEMS.length };
  } catch (error) {
    console.error("Error initializing marketplace:", error);
    return { success: false, error };
  }
}

// ============================================
// GET MARKETPLACE ITEMS
// ============================================

export async function getMarketplaceItems(userId?: string) {
  try {
    const items = await prisma.marketplaceItem.findMany({
      where: { isActive: true },
      orderBy: { pointsCost: "asc" },
      take: 100 // Enforce Limit
    });

    // If userId provided, check eligibility
    if (userId) {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { customerTier: true },
      });

      const pointsBalance = await getLoyaltyPointsBalance(userId);

      const itemsWithEligibility = items.map((item) => ({
        ...item,
        canAfford:
          pointsBalance.success &&
          (pointsBalance.total || 0) >= item.pointsCost,
        tierEligible:
          !item.minTier || (user?.customerTier || "BRONZE") >= item.minTier,
        eligible:
          pointsBalance.success &&
          (pointsBalance.total || 0) >= item.pointsCost &&
          (!item.minTier || (user?.customerTier || "BRONZE") >= item.minTier),
      }));

      return { success: true, items: itemsWithEligibility };
    }

    return { success: true, items };
  } catch (error) {
    console.error("Error getting marketplace items:", error);
    return { success: false, error };
  }
}

// ============================================
// REDEEM POINTS
// ============================================

export async function redeemPoints(userId: string, itemId: string) {
  try {
    // Use transaction for atomic operation and double-spend protection
    const result = await prisma.$transaction(async (tx) => {
      // 1. Fetch Item details
      const item = await tx.marketplaceItem.findUnique({
        where: { id: itemId },
      });

      if (!item || !item.isActive) {
        throw new Error("Item not available");
      }

      // Check stock
      if (item.availableStock !== null && item.availableStock <= 0) {
        throw new Error("Item out of stock");
      }

      // 2. Fetch User & ATOMICALLY CHECK Balance in one query if possible
      // Or select for update. Since we can't select for update easily in Prisma without raw query,
      // We will perform the check in the application logic BUT rely on an atomic update which will FAIL if condition isn't met?
      // No, Prisma update "where" is limited.
      // Better approach: Read User fresh inside TX.
      
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { customerTier: true, loyaltyPointsBalance: true, email: true, name: true } 
      });

      if (!user) throw new Error("User not found");

      // Check Tier
      if (item.minTier && user.customerTier < item.minTier) {
        throw new Error(`This item requires ${item.minTier} tier or higher`);
      }

      // Check Balance (DB value is truth source)
      if (user.loyaltyPointsBalance < item.pointsCost) {
        throw new Error("Insufficient points");
      }

      // 3. ATOMIC DEDUCTION
      // We use `update` with `decrement`.
      // To strictly prevent race between read (line 226) and write, 
      // we can add a `where` clause condition! `loyaltyPointsBalance: { gte: item.pointsCost }`?
      // Unique constraints are required for `where`. `id` is unique.
      // We will just optimistically decrement, and verify result? 
      // No, we can just assume that since we read `user` inside the TX, and standard isolation (Read Committed) 
      // might allow non-repeatable reads. But Prisma + Postgres typically handles this well if we use the atomic update.
      // The most robust way: `updateMany` allows filtering by non-unique fields? But we need to update by ID.
      // Actually: Transaction ensures that if we DEDUCT here, and another TX DEDUCTS, they verify against the sequence.
      // BUT if we just check `if (curr < cost)` then `update`, the `curr` might be stale.
      // The Post-Update Check pattern (like Flash Sales) works here too!
      
      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: { loyaltyPointsBalance: { decrement: item.pointsCost } }
      });

      if (updatedUser.loyaltyPointsBalance < 0) {
          throw new Error("Insufficient points (double-spend prevented)");
      }

      // 4. Create Ledger Entry
      await tx.loyaltyPoint.create({
        data: {
          userId,
          points: -item.pointsCost,
          reason: `Redeemed: ${item.name}`,
          type: "REDEMPTION",
        },
      });

      // 5. Create Redemption Record
      // Generate voucher code if applicable
      let voucherCode = null;
      let voucherValue = null;

      if (
        item.itemType === "DISCOUNT_VOUCHER" ||
        item.itemType === "GIFT_CARD"
      ) {
        voucherCode = generateDiscountCode();
        const details = JSON.parse(item.itemDetails);
        voucherValue = details.discountValue || details.value;
      }

      const redemption = await tx.pointRedemption.create({
        data: {
          userId,
          itemId,
          pointsSpent: item.pointsCost,
          voucherCode,
          voucherValue,
          expiresAt: new Date(
            Date.now() + item.expiryDays * 24 * 60 * 60 * 1000,
          ),
        },
      });

      // Update item stock
      if (item.availableStock !== null) {
        await tx.marketplaceItem.update({
          where: { id: itemId },
          data: { availableStock: { decrement: 1 } },
        });
      }

      return redemption;
    });

    return {
      success: true,
      redemption: result,
      message: "Points redeemed successfully!",
    };
  } catch (error: any) {
    if (error.message.includes("Insufficient points") || error.message.includes("double-spend")) {
         return { success: false, error: "Insufficient points" };
    }
    console.error("Error redeeming points:", error);
    return { success: false, error: error.message || "Error processing redemption" };
  }
}

// ============================================
// GET USER REDEMPTIONS
// ============================================

export async function getUserRedemptions(userId: string) {
  try {
    const redemptions = await prisma.pointRedemption.findMany({
      where: { userId },
      include: { item: true },
      orderBy: { createdAt: "desc" },
    });

    const active = redemptions.filter(
      (r) => !r.isUsed && (!r.expiresAt || r.expiresAt > new Date()),
    );

    const expired = redemptions.filter(
      (r) => !r.isUsed && r.expiresAt && r.expiresAt <= new Date(),
    );

    const used = redemptions.filter((r) => r.isUsed);

    return {
      success: true,
      redemptions: {
        all: redemptions,
        active,
        expired,
        used,
      },
      stats: {
        totalRedeemed: redemptions.length,
        totalPointsSpent: redemptions.reduce(
          (sum, r) => sum + r.pointsSpent,
          0,
        ),
        activeVouchers: active.length,
      },
    };
  } catch (error) {
    console.error("Error getting user redemptions:", error);
    return { success: false, error };
  }
}

// ============================================
// USE VOUCHER
// ============================================

export async function useVoucher(voucherCode: string, bookingId: string) {
  try {
    const redemption = await prisma.pointRedemption.findUnique({
      where: { voucherCode },
      include: { item: true },
    });

    if (!redemption) {
      return { success: false, error: "Invalid voucher code" };
    }

    if (redemption.isUsed) {
      return { success: false, error: "Voucher already used" };
    }

    if (redemption.expiresAt && redemption.expiresAt < new Date()) {
      return { success: false, error: "Voucher expired" };
    }

    // Mark as used
    await prisma.pointRedemption.update({
      where: { voucherCode },
      data: {
        isUsed: true,
        usedAt: new Date(),
      },
    });

    return {
      success: true,
      discount: redemption.voucherValue || 0,
      message: "Voucher applied successfully",
    };
  } catch (error) {
    console.error("Error using voucher:", error);
    return { success: false, error: "Error applying voucher" };
  }
}

// ============================================
// EXPIRE OLD VOUCHERS
// ============================================

export async function expireOldVouchers() {
  try {
    const now = new Date();

    const result = await prisma.pointRedemption.updateMany({
      where: {
        isUsed: false,
        expiresAt: { lt: now },
      },
      data: {
        // Mark as expired (we can add a status field if needed)
      },
    });

    return {
      success: true,
      expired: result.count,
    };
  } catch (error) {
    console.error("Error expiring old vouchers:", error);
    return { success: false, error };
  }
}
