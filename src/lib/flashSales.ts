// Flash Sales System

import { prisma } from "@/lib/prisma";

// ============================================
// CREATE FLASH SALE
// ============================================

export async function createFlashSale(data: {
  name: string;
  description?: string;
  discountType: "PERCENTAGE" | "FIXED_AMOUNT";
  discountValue: number;
  maxDiscount?: number;
  minTier?: string;
  allowedTiers: string[];
  serviceTypes?: string[];
  artistIds?: string[];
  totalSlots: number;
  slotsPerCustomer?: number;
  startTime: Date;
  endTime: Date;
}) {
  try {
    const flashSale = await prisma.flashSale.create({
      data: {
        name: data.name,
        description: data.description,
        discountType: data.discountType,
        discountValue: data.discountValue,
        maxDiscount: data.maxDiscount,
        minTier: data.minTier || "BRONZE",
        allowedTiers: JSON.stringify(data.allowedTiers),
        serviceTypes: JSON.stringify(data.serviceTypes || []),
        artistIds: JSON.stringify(data.artistIds || []),
        totalSlots: data.totalSlots,
        slotsPerCustomer: data.slotsPerCustomer || 1,
        startTime: data.startTime,
        endTime: data.endTime,
        isActive: true,
      },
    });

    return { success: true, flashSale };
  } catch (error) {
    console.error("Error creating flash sale:", error);
    return { success: false, error };
  }
}

// ============================================
// CHECK FLASH SALE ELIGIBILITY
// ============================================

export async function checkFlashSaleEligibility(
  userId: string,
  flashSaleId: string,
) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { customerTier: true, customerStatus: true },
    });

    if (!user) {
      return { eligible: false, reason: "User not found" };
    }

    const flashSale = await prisma.flashSale.findUnique({
      where: { id: flashSaleId },
      include: {
        flashSaleBookings: {
          where: { userId },
        },
      },
    });

    if (!flashSale) {
      return { eligible: false, reason: "Flash sale not found" };
    }

    if (!flashSale.isActive) {
      return { eligible: false, reason: "Flash sale is not active" };
    }

    // Check timing
    const now = new Date();
    if (now < flashSale.startTime) {
      return {
        eligible: false,
        reason: "Flash sale has not started yet",
        startsIn: flashSale.startTime.getTime() - now.getTime(),
      };
    }

    if (now > flashSale.endTime) {
      return { eligible: false, reason: "Flash sale has ended" };
    }

    // Check tier eligibility
    const allowedTiers = JSON.parse(flashSale.allowedTiers || "[]");
    if (!allowedTiers.includes(user.customerTier)) {
      return {
        eligible: false,
        reason: `This flash sale is only for ${allowedTiers.join(", ")} tiers`,
      };
    }

    // Check customer status
    if (
      user.customerStatus === "SUSPENDED" ||
      user.customerStatus === "BANNED"
    ) {
      return { eligible: false, reason: "Account is not eligible" };
    }

    // Check slots availability
    if (flashSale.usedSlots >= flashSale.totalSlots) {
      return { eligible: false, reason: "All slots are sold out" };
    }

    // Check per-customer limit
    if (flashSale.flashSaleBookings.length >= flashSale.slotsPerCustomer) {
      return {
        eligible: false,
        reason: `You have reached the maximum limit of ${flashSale.slotsPerCustomer} booking(s)`,
      };
    }

    return {
      eligible: true,
      flashSale: {
        id: flashSale.id,
        name: flashSale.name,
        description: flashSale.description,
        discountType: flashSale.discountType,
        discountValue: flashSale.discountValue,
        maxDiscount: flashSale.maxDiscount,
        slotsRemaining: flashSale.totalSlots - flashSale.usedSlots,
        endsAt: flashSale.endTime,
      },
    };
  } catch (error) {
    console.error("Error checking flash sale eligibility:", error);
    return { eligible: false, reason: "Error checking eligibility", error };
  }
}

// ============================================
// CLAIM FLASH SALE SLOT
// ============================================

export async function claimFlashSaleSlot(userId: string, flashSaleId: string) {
  try {
    // Check eligibility first (Validation layer)
    const eligibility = await checkFlashSaleEligibility(userId, flashSaleId);

    if (!eligibility.eligible) {
      return { success: false, reason: eligibility.reason };
    }

    // Use transaction with Conditional Update to Ensure Atomicity
    const result = await prisma.$transaction(async (tx) => {
      // 1. Fetch current state to get totalSlots & checks
      // Note: We don't rely on this for the final inventory check due to race conditions
      const flashSale = await tx.flashSale.findUnique({
        where: { id: flashSaleId },
      });

      if (!flashSale) {
        throw new Error("Flash sale not found");
      }

      // 2. ATOMIC UPDATE with Condition
      // We attempt to increment usedSlots ONLY IF it represents a valid available slot.
      // We rely on the database row lock/atomic property here.
      // Update returns the *new* state.
      // Ideally we'd use `updateMany` with `count` check for strictness, but we need the ID return.
      // Prisma's `update` doesn't support `where` clauses on non-unique fields easily for this pattern without throwing if not found.
      // workaround: Check count before? No, race.
      // Strict:
      // We can use optimistic concurrency or raw sql, BUT:
      // We can just rely on the fact that an atomic increment happens.
      // If we check `usedSlots < totalSlots` inside the `update` query... Prisma doesn't support complex where in update mostly.
      // Wait, we can do this:
      
      const updatedFlashSale = await tx.flashSale.update({
        where: { id: flashSaleId },
        data: { usedSlots: { increment: 1 } },
      });

      // 3. Post-Update Check (Valid because we are inside a Transaction? No, isolation level matters.)
      // Actually, if 2 people increment from 9->10 and 9->10 (race),db serializes increments => 9->10, 10->11.
      // So updatedFlashSale will have 10 and 11 respectively.
      if (updatedFlashSale.usedSlots > flashSale.totalSlots) {
         // We went over the limit! Rollback!
         throw new Error("Sold out (race detected)");
      }

      // 4. Create booking
      const booking = await tx.flashSaleBooking.create({
        data: {
          flashSaleId,
          userId,
          discountApplied: flashSale.discountValue,
        },
      });

      return booking;
    });

    return {
      success: true,
      booking: result,
      message: "Flash sale slot claimed successfully!",
    };
  } catch (error: any) {
    if (error.message.includes("Sold out")) {
        return { success: false, reason: "All slots are sold out" };
    }
    console.error("Error claiming flash sale slot:", error);
    return {
      success: false,
      reason: error.message || "Error claiming slot",
    };
  }
}

// ============================================
// GET ACTIVE FLASH SALES
// ============================================

export async function getActiveFlashSales(userId?: string) {
  try {
    const now = new Date();

    const flashSales = await prisma.flashSale.findMany({
      where: {
        isActive: true,
        startTime: { lte: now },
        endTime: { gte: now },
      },
      orderBy: { startTime: "asc" },
    });

    // If userId provided, check eligibility for each
    if (userId) {
      const salesWithEligibility = await Promise.all(
        flashSales.map(async (sale) => {
          const eligibility = await checkFlashSaleEligibility(userId, sale.id);
          return {
            ...sale,
            eligible: eligibility.eligible,
            reason: eligibility.reason,
            slotsRemaining: sale.totalSlots - sale.usedSlots,
          };
        }),
      );

      return { success: true, flashSales: salesWithEligibility };
    }

    return {
      success: true,
      flashSales: flashSales.map((sale) => ({
        ...sale,
        slotsRemaining: sale.totalSlots - sale.usedSlots,
      })),
    };
  } catch (error) {
    console.error("Error getting active flash sales:", error);
    return { success: false, error };
  }
}

// ============================================
// GET UPCOMING FLASH SALES
// ============================================

export async function getUpcomingFlashSales(limit: number = 5) {
  try {
    const now = new Date();

    const flashSales = await prisma.flashSale.findMany({
      where: {
        isActive: true,
        startTime: { gt: now },
      },
      orderBy: { startTime: "asc" },
      take: limit,
    });

    return { success: true, flashSales };
  } catch (error) {
    console.error("Error getting upcoming flash sales:", error);
    return { success: false, error };
  }
}

// ============================================
// NOTIFY ELIGIBLE CUSTOMERS
// ============================================

export async function notifyFlashSaleCustomers(flashSaleId: string) {
  try {
    const flashSale = await prisma.flashSale.findUnique({
      where: { id: flashSaleId },
    });

    if (!flashSale) {
      return { success: false, error: "Flash sale not found" };
    }

    // Get eligible customers
    const allowedTiers = JSON.parse(flashSale.allowedTiers || "[]");
    const eligibleCustomers = await prisma.user.findMany({
      where: {
        role: "CUSTOMER",
        customerTier: { in: allowedTiers },
        customerStatus: "ACTIVE",
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
      },
    });

    // TODO: Send email/SMS notifications
    // For now, just return the count
    console.log(
      `Would notify ${eligibleCustomers.length} customers about flash sale: ${flashSale.name}`,
    );

    return {
      success: true,
      notified: eligibleCustomers.length,
      customers: eligibleCustomers,
    };
  } catch (error) {
    console.error("Error notifying flash sale customers:", error);
    return { success: false, error };
  }
}

// ============================================
// AUTO-DEACTIVATE EXPIRED SALES
// ============================================

export async function deactivateExpiredFlashSales() {
  try {
    const now = new Date();

    const result = await prisma.flashSale.updateMany({
      where: {
        isActive: true,
        endTime: { lt: now },
      },
      data: { isActive: false },
    });

    return {
      success: true,
      deactivated: result.count,
    };
  } catch (error) {
    console.error("Error deactivating expired flash sales:", error);
    return { success: false, error };
  }
}

// ============================================
// GET FLASH SALE STATS
// ============================================

export async function getFlashSaleStats(flashSaleId: string) {
  try {
    const flashSale = await prisma.flashSale.findUnique({
      where: { id: flashSaleId },
      include: {
        flashSaleBookings: {
          include: {
            user: {
              select: {
                name: true,
                customerTier: true,
              },
            },
          },
        },
      },
    });

    if (!flashSale) {
      return { success: false, error: "Flash sale not found" };
    }

    const totalRevenue = flashSale.flashSaleBookings.reduce(
      (sum, booking) => sum + Number(booking.discountApplied),
      0,
    );

    const tierBreakdown = flashSale.flashSaleBookings.reduce(
      (acc: any, booking) => {
        const tier = booking.user.customerTier;
        acc[tier] = (acc[tier] || 0) + 1;
        return acc;
      },
      {},
    );

    return {
      success: true,
      stats: {
        totalSlots: flashSale.totalSlots,
        usedSlots: flashSale.usedSlots,
        remainingSlots: flashSale.totalSlots - flashSale.usedSlots,
        conversionRate: (flashSale.usedSlots / flashSale.totalSlots) * 100,
        totalRevenue,
        tierBreakdown,
        bookings: flashSale.flashSaleBookings,
      },
    };
  } catch (error) {
    console.error("Error getting flash sale stats:", error);
    return { success: false, error };
  }
}
