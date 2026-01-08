// Behavior Tracking & Analytics System

import { prisma } from "@/lib/prisma";

// ============================================
// BEHAVIOR EVENT TYPES
// ============================================

export enum BehaviorEvent {
  PAGE_VIEW = "PAGE_VIEW",
  ARTIST_VIEW = "ARTIST_VIEW",
  SEARCH = "SEARCH",
  BOOKING_INITIATED = "BOOKING_INITIATED",
  BOOKING_COMPLETED = "BOOKING_COMPLETED",
  BOOKING_CANCELLED = "BOOKING_CANCELLED",
  REVIEW_SUBMITTED = "REVIEW_SUBMITTED",
  PROFILE_UPDATED = "PROFILE_UPDATED",
  REFERRAL_SENT = "REFERRAL_SENT",
  DISCOUNT_USED = "DISCOUNT_USED",
}

// ============================================
// TRACK BEHAVIOR
// ============================================

export async function trackBehavior(
  userId: string,
  eventType: BehaviorEvent,
  eventData?: any,
  request?: Request,
) {
  try {
    // Get IP and user agent from request if available
    let ipAddress: string | undefined;
    let userAgent: string | undefined;

    if (request) {
      ipAddress =
        request.headers.get("x-forwarded-for") ||
        request.headers.get("x-real-ip") ||
        undefined;
      userAgent = request.headers.get("user-agent") || undefined;
    }

    // Create behavior record
    await prisma.customerBehavior.create({
      data: {
        userId,
        eventType,
        eventData: eventData ? JSON.stringify(eventData) : null,
        ipAddress,
        userAgent,
      },
    });

    // Update analytics based on event type
    await updateCustomerAnalytics(userId, eventType, eventData);

    return { success: true };
  } catch (error) {
    console.error("Error tracking behavior:", error);
    return { success: false, error };
  }
}

// ============================================
// UPDATE CUSTOMER ANALYTICS
// ============================================

export async function updateCustomerAnalytics(
  userId: string,
  eventType: BehaviorEvent,
  eventData?: any,
) {
  try {
    // Get or create analytics record
    let analytics = await prisma.customerAnalytics.findUnique({
      where: { userId },
    });

    if (!analytics) {
      analytics = await prisma.customerAnalytics.create({
        data: { userId },
      });
    }

    // Update based on event type
    const updates: any = {
      lastActiveDate: new Date(),
    };

    switch (eventType) {
      case BehaviorEvent.PAGE_VIEW:
        updates.profileViews = { increment: 1 };
        break;

      case BehaviorEvent.ARTIST_VIEW:
        updates.artistViews = { increment: 1 };
        break;

      case BehaviorEvent.SEARCH:
        updates.searchCount = { increment: 1 };
        break;

      case BehaviorEvent.BOOKING_COMPLETED:
        updates.completedBookings = { increment: 1 };
        // Update booking frequency
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { registrationDate: true, totalBookings: true },
        });
        if (user) {
          const monthsSinceRegistration =
            (Date.now() - user.registrationDate.getTime()) /
            (1000 * 60 * 60 * 24 * 30);
          updates.bookingFrequency =
            user.totalBookings / Math.max(monthsSinceRegistration, 1);
        }
        break;

      case BehaviorEvent.BOOKING_CANCELLED:
        updates.cancelledBookings = { increment: 1 };
        break;
    }

    // Update analytics
    await prisma.customerAnalytics.update({
      where: { userId },
      data: updates,
    });

    // Recalculate engagement score
    await recalculateEngagementScore(userId);

    return { success: true };
  } catch (error) {
    console.error("Error updating customer analytics:", error);
    return { success: false, error };
  }
}

// ============================================
// RECALCULATE ENGAGEMENT SCORE
// ============================================

export async function recalculateEngagementScore(userId: string) {
  try {
    const analytics = await prisma.customerAnalytics.findUnique({
      where: { userId },
    });

    if (!analytics) return;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { totalBookings: true, totalReviews: true },
    });

    if (!user) return;

    // Calculate engagement score (0-100)
    let score = 0;

    // Booking activity (40 points max)
    score += Math.min(user.totalBookings * 4, 40);

    // Review activity (20 points max)
    score += Math.min(user.totalReviews * 4, 20);

    // Artist views (15 points max)
    score += Math.min(analytics.artistViews * 0.5, 15);

    // Search activity (10 points max)
    score += Math.min(analytics.searchCount * 0.5, 10);

    // Profile views (10 points max)
    score += Math.min(analytics.profileViews * 0.5, 10);

    // Booking frequency bonus (5 points max)
    score += Math.min(analytics.bookingFrequency * 5, 5);

    // Update engagement score
    await prisma.customerAnalytics.update({
      where: { userId },
      data: { engagementScore: Math.min(Math.round(score), 100) },
    });

    return { success: true, score: Math.round(score) };
  } catch (error) {
    console.error("Error recalculating engagement score:", error);
    return { success: false, error };
  }
}

// ============================================
// UPDATE USER STATS AFTER BOOKING
// ============================================

export async function updateUserStatsAfterBooking(
  userId: string,
  bookingAmount: number,
  isCompleted: boolean = false,
) {
  try {
    const updates: any = {
      totalBookings: { increment: 1 },
      totalSpent: { increment: bookingAmount },
      lastBookingDate: new Date(),
    };

    if (isCompleted) {
      // Update lifetime value
      updates.lifetimeValue = { increment: bookingAmount };
    }

    await prisma.user.update({
      where: { id: userId },
      data: updates,
    });

    // Track behavior
    await trackBehavior(
      userId,
      isCompleted
        ? BehaviorEvent.BOOKING_COMPLETED
        : BehaviorEvent.BOOKING_INITIATED,
      { amount: bookingAmount },
    );

    // Recalculate tier
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (user) {
      const { calculateCustomerTier } = await import("@/lib/loyalty");
      const newTier = calculateCustomerTier(user);

      if (newTier !== user.customerTier) {
        await prisma.user.update({
          where: { id: userId },
          data: { customerTier: newTier },
        });

        // Award tier upgrade points
        await awardLoyaltyPoints(
          userId,
          100,
          "Tier upgrade bonus",
          "TIER_UPGRADE",
        );
      }
    }

    return { success: true };
  } catch (error) {
    console.error("Error updating user stats after booking:", error);
    return { success: false, error };
  }
}

// ============================================
// UPDATE USER RATING
// ============================================

export async function updateUserRating(userId: string, newRating: number) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { averageRating: true, totalReviews: true },
    });

    if (!user) return { success: false, error: "User not found" };

    const currentAvg = user.averageRating || 0;
    const currentTotal = user.totalReviews;

    // Calculate new average
    const newAverage =
      (currentAvg * currentTotal + newRating) / (currentTotal + 1);

    await prisma.user.update({
      where: { id: userId },
      data: {
        averageRating: newAverage,
        totalReviews: { increment: 1 },
      },
    });

    // Track behavior
    await trackBehavior(userId, BehaviorEvent.REVIEW_SUBMITTED, {
      rating: newRating,
    });

    // Award points for review
    await awardLoyaltyPoints(
      userId,
      10,
      "Review submitted",
      "REVIEW_SUBMITTED",
    );

    // Update reputation if high rating
    if (newRating === 5) {
      await updateReputationScore(userId, 3, "HIGH_RATING_GIVEN");
    }

    return { success: true, newAverage };
  } catch (error) {
    console.error("Error updating user rating:", error);
    return { success: false, error };
  }
}

// ============================================
// AWARD LOYALTY POINTS
// ============================================

export async function awardLoyaltyPoints(
  userId: string,
  points: number,
  reason: string,
  type: string,
  expiresInDays?: number,
) {
  try {
    const expiresAt = expiresInDays
      ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000)
      : null;

    // Use transaction to ensure Ledger and Balance stay in sync
    await prisma.$transaction([
      prisma.loyaltyPoint.create({
        data: {
          userId,
          points,
          reason,
          type,
          expiresAt,
        },
      }),
      prisma.user.update({
        where: { id: userId },
        data: {
          loyaltyPointsBalance: { increment: points },
        },
      }),
    ]);

    return { success: true };
  } catch (error) {
    console.error("Error awarding loyalty points:", error);
    return { success: false, error };
  }
}

// ============================================
// REVOKE LOYALTY POINTS
// ============================================

// function to revoke loyalty points (e.g. on cancellation)
export async function revokeLoyaltyPoints(
  userId: string,
  points: number,
  reason: string,
) {
  try {
    await prisma.$transaction([
      prisma.loyaltyPoint.create({
        data: {
          userId,
          points: -points, // Negative entry
          type: "REVOKED", // or CANCELLATION
          reason,
        },
      }),
      prisma.user.update({
        where: { id: userId },
        data: {
          loyaltyPointsBalance: { decrement: points },
        },
      }),
    ]);
    return { success: true };
  } catch (error) {
    console.error("Error revoking loyalty points:", error);
    return { success: false, error };
  }
}

// ============================================
// GET LOYALTY POINTS BALANCE
// ============================================

export async function getLoyaltyPointsBalance(userId: string) {
  try {
    const points = await prisma.loyaltyPoint.findMany({
      where: {
        userId,
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      },
    });

    const total = points.reduce((sum, p) => sum + p.points, 0);
    const expiringSoon = points.filter(
      (p) =>
        p.expiresAt &&
        p.expiresAt.getTime() - Date.now() < 30 * 24 * 60 * 60 * 1000,
    );

    return {
      success: true,
      total,
      expiringSoon: expiringSoon.reduce((sum, p) => sum + p.points, 0),
      points,
    };
  } catch (error) {
    console.error("Error getting loyalty points balance:", error);
    return { success: false, error };
  }
}

// ============================================
// UPDATE REPUTATION SCORE
// ============================================

export async function updateReputationScore(
  userId: string,
  change: number,
  reason: string,
) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { reputationScore: true, customerStatus: true },
    });

    if (!user) return { success: false, error: "User not found" };

    const newScore = Math.max(0, Math.min(100, user.reputationScore + change));

    await prisma.user.update({
      where: { id: userId },
      data: { reputationScore: newScore },
    });

    // Check if status needs to be updated
    let newStatus = user.customerStatus;
    let shouldCreateAlert = false;
    let alertSeverity = "LOW";

    if (newScore < 30 && user.customerStatus !== "SUSPENDED") {
      newStatus = "SUSPENDED";
      shouldCreateAlert = true;
      alertSeverity = "CRITICAL";
    } else if (newScore < 50 && user.customerStatus !== "RESTRICTED") {
      newStatus = "RESTRICTED";
      shouldCreateAlert = true;
      alertSeverity = "HIGH";
    } else if (newScore < 70 && user.customerStatus !== "WARNING") {
      newStatus = "WARNING";
      shouldCreateAlert = true;
      alertSeverity = "MEDIUM";
    } else if (newScore >= 70 && user.customerStatus !== "ACTIVE") {
      newStatus = "ACTIVE";
    }

    if (newStatus !== user.customerStatus) {
      await prisma.user.update({
        where: { id: userId },
        data: { customerStatus: newStatus },
      });
    }

    // Create reputation alert if needed
    if (shouldCreateAlert && change < 0) {
      await createReputationAlert(userId, reason, alertSeverity, {
        scoreChange: change,
        newScore,
        oldStatus: user.customerStatus,
        newStatus,
      });
    }

    return { success: true, newScore, newStatus };
  } catch (error) {
    console.error("Error updating reputation score:", error);
    return { success: false, error };
  }
}

// ============================================
// CREATE REPUTATION ALERT
// ============================================

export async function createReputationAlert(
  userId: string,
  reason: string,
  severity: string,
  details?: any,
) {
  try {
    await prisma.reputationAlert.create({
      data: {
        userId,
        alertType: "MULTIPLE_COMPLAINTS", // Default, should be determined by caller
        severity,
        reason,
        details: details ? JSON.stringify(details) : null,
        adminNotified: false,
      },
    });

    // TODO: Send email notification to admin
    // TODO: Send notification to affected artists

    return { success: true };
  } catch (error) {
    console.error("Error creating reputation alert:", error);
    return { success: false, error };
  }
}

// ============================================
// GET CUSTOMER ANALYTICS
// ============================================

export async function getCustomerAnalytics(userId: string) {
  try {
    const analytics = await prisma.customerAnalytics.findUnique({
      where: { userId },
    });

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        totalBookings: true,
        totalSpent: true,
        averageRating: true,
        totalReviews: true,
        customerTier: true,
        reputationScore: true,
        customerStatus: true,
      },
    });

    const pointsBalance = await getLoyaltyPointsBalance(userId);

    return {
      success: true,
      analytics,
      user,
      loyaltyPoints: pointsBalance.success ? pointsBalance.total : 0,
    };
  } catch (error) {
    console.error("Error getting customer analytics:", error);
    return { success: false, error };
  }
}
