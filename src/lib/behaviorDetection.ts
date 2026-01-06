// Bad Behavior Detection System

import { prisma } from "@/lib/prisma";
import { createReputationAlert, updateReputationScore } from "./analytics";

// ============================================
// DETECTION RULES
// ============================================

/**
 * Rule 1: Consistent Low Ratings
 * Triggers when customer gives low ratings (< 3 stars) consistently
 */
export async function detectLowRatingPattern(userId: string) {
  try {
    const reviews = await prisma.review.findMany({
      where: { customerId: userId },
      select: { rating: true },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    if (reviews.length < 5) return { triggered: false };

    const avgRating =
      reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    const lowRatingCount = reviews.filter((r) => r.rating < 3).length;

    if (avgRating < 3.0 && lowRatingCount >= 5) {
      await createReputationAlert(
        userId,
        "Customer consistently gives low ratings",
        "MEDIUM",
        {
          averageRating: avgRating,
          lowRatingCount,
          totalReviews: reviews.length,
        },
      );

      await updateReputationScore(
        userId,
        -5,
        "Consistent low ratings detected",
      );

      return { triggered: true, avgRating, lowRatingCount };
    }

    return { triggered: false };
  } catch (error) {
    console.error("Error detecting low rating pattern:", error);
    return { triggered: false, error };
  }
}

/**
 * Rule 2: Excessive Cancellations
 * Triggers when cancellation rate exceeds 30%
 */
export async function detectExcessiveCancellations(userId: string) {
  try {
    const bookings = await prisma.booking.findMany({
      where: { customerId: userId },
      select: { status: true },
    });

    if (bookings.length < 3) return { triggered: false };

    const cancelledCount = bookings.filter(
      (b) => b.status === "CANCELLED",
    ).length;
    const cancellationRate = cancelledCount / bookings.length;

    if (cancellationRate > 0.3) {
      await createReputationAlert(
        userId,
        "Cancellation rate exceeds 30%",
        "HIGH",
        {
          totalBookings: bookings.length,
          cancelledBookings: cancelledCount,
          cancellationRate: Math.round(cancellationRate * 100),
        },
      );

      await updateReputationScore(userId, -10, "Excessive cancellations");

      // Update user status to WARNING
      await prisma.user.update({
        where: { id: userId },
        data: {
          customerStatus: "WARNING",
          warningCount: { increment: 1 },
          lastWarningDate: new Date(),
        },
      });

      return { triggered: true, cancellationRate, cancelledCount };
    }

    return { triggered: false };
  } catch (error) {
    console.error("Error detecting excessive cancellations:", error);
    return { triggered: false, error };
  }
}

/**
 * Rule 3: Multiple Artist Complaints
 * Triggers when 2 or more artists report issues
 */
export async function detectMultipleComplaints(userId: string) {
  try {
    const complaints = await prisma.reputationAlert.findMany({
      where: {
        userId,
        alertType: "RUDE_BEHAVIOR_REPORTED",
      },
    });

    if (complaints.length >= 2) {
      await createReputationAlert(
        userId,
        "Multiple artists reported issues with this customer",
        "CRITICAL",
        {
          complaintCount: complaints.length,
        },
      );

      await updateReputationScore(userId, -20, "Multiple artist complaints");

      // Update user status to RESTRICTED
      await prisma.user.update({
        where: { id: userId },
        data: {
          customerStatus: "RESTRICTED",
          isDiscountEligible: false,
        },
      });

      return { triggered: true, complaintCount: complaints.length };
    }

    return { triggered: false };
  } catch (error) {
    console.error("Error detecting multiple complaints:", error);
    return { triggered: false, error };
  }
}

/**
 * Rule 4: No-Show Pattern
 * Triggers when customer has 2+ no-shows
 */
export async function detectNoShowPattern(userId: string) {
  try {
    const noShows = await prisma.customerBehavior.findMany({
      where: {
        userId,
        eventType: "BOOKING_CANCELLED",
        eventData: {
          contains: "no-show",
        },
      },
    });

    if (noShows.length >= 2) {
      await createReputationAlert(
        userId,
        "Customer has multiple no-shows",
        "HIGH",
        {
          noShowCount: noShows.length,
        },
      );

      await updateReputationScore(userId, -15, "Multiple no-shows");

      // Update user status to WARNING
      await prisma.user.update({
        where: { id: userId },
        data: {
          customerStatus: "WARNING",
          warningCount: { increment: 1 },
          lastWarningDate: new Date(),
        },
      });

      return { triggered: true, noShowCount: noShows.length };
    }

    return { triggered: false };
  } catch (error) {
    console.error("Error detecting no-show pattern:", error);
    return { triggered: false, error };
  }
}

/**
 * Rule 5: Late Cancellations
 * Triggers when customer cancels within 24 hours multiple times
 */
export async function detectLateCancellations(userId: string) {
  try {
    const recentCancellations = await prisma.booking.findMany({
      where: {
        customerId: userId,
        status: "CANCELLED",
      },
      select: {
        eventDate: true,
        updatedAt: true,
      },
    });

    const lateCancellations = recentCancellations.filter((booking) => {
      const hoursDifference =
        (booking.eventDate.getTime() - booking.updatedAt.getTime()) /
        (1000 * 60 * 60);
      return hoursDifference < 24;
    });

    if (lateCancellations.length >= 2) {
      await createReputationAlert(
        userId,
        "Multiple late cancellations (< 24 hours notice)",
        "MEDIUM",
        {
          lateCancellationCount: lateCancellations.length,
        },
      );

      await updateReputationScore(userId, -10, "Late cancellations");

      return {
        triggered: true,
        lateCancellationCount: lateCancellations.length,
      };
    }

    return { triggered: false };
  } catch (error) {
    console.error("Error detecting late cancellations:", error);
    return { triggered: false, error };
  }
}

// ============================================
// RUN ALL DETECTION RULES
// ============================================

export async function runBehaviorDetection(userId: string) {
  try {
    const results = {
      lowRatings: await detectLowRatingPattern(userId),
      excessiveCancellations: await detectExcessiveCancellations(userId),
      multipleComplaints: await detectMultipleComplaints(userId),
      noShows: await detectNoShowPattern(userId),
      lateCancellations: await detectLateCancellations(userId),
    };

    const triggeredRules = Object.entries(results)
      .filter(([_, result]) => result.triggered)
      .map(([rule]) => rule);

    return {
      success: true,
      triggeredRules,
      results,
    };
  } catch (error) {
    console.error("Error running behavior detection:", error);
    return { success: false, error };
  }
}

// ============================================
// SCHEDULED DETECTION (Run daily)
// ============================================

export async function runScheduledBehaviorDetection() {
  try {
    // Get all active customers
    const customers = await prisma.user.findMany({
      where: {
        role: "CUSTOMER",
        customerStatus: { in: ["ACTIVE", "WARNING"] },
      },
      select: { id: true },
    });

    const results = [];

    for (const customer of customers) {
      const detection = await runBehaviorDetection(customer.id);
      if (detection.triggeredRules && detection.triggeredRules.length > 0) {
        results.push({
          userId: customer.id,
          triggeredRules: detection.triggeredRules,
        });
      }
    }

    return {
      success: true,
      checkedCustomers: customers.length,
      flaggedCustomers: results.length,
      results,
    };
  } catch (error) {
    console.error("Error running scheduled behavior detection:", error);
    return { success: false, error };
  }
}
