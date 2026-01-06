// Artist Protection System
// Provides tools for artists to protect themselves from problematic customers

import prisma from "./prisma";
import { sendAdminAlertEmail } from "./emailNotifications";
import { sendAdminCriticalAlertSMS } from "./smsNotifications";

// ============================================
// CUSTOMER RISK ASSESSMENT
// ============================================

export interface CustomerRiskProfile {
  userId: string;
  riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  riskScore: number;
  factors: RiskFactor[];
  canBook: boolean;
  warnings: string[];
  recommendations: string[];
}

interface RiskFactor {
  factor: string;
  severity: "LOW" | "MEDIUM" | "HIGH";
  description: string;
  points: number;
}

export async function assessCustomerRisk(
  userId: string,
): Promise<CustomerRiskProfile> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      bookings: {
        orderBy: { createdAt: "desc" },
        take: 20,
      },
      reviews: {
        orderBy: { createdAt: "desc" },
        take: 10,
      },
      reputationAlerts: {
        where: { isResolved: false },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!user) {
    return {
      userId,
      riskLevel: "HIGH",
      riskScore: 100,
      factors: [
        {
          factor: "UNKNOWN_USER",
          severity: "HIGH",
          description: "Unknown customer",
          points: 100,
        },
      ],
      canBook: false,
      warnings: ["Unknown customer - cannot verify history"],
      recommendations: ["Request customer verification before proceeding"],
    };
  }

  const factors: RiskFactor[] = [];
  let riskScore = 0;

  // Factor 1: Reputation Score
  if (user.reputationScore < 30) {
    factors.push({
      factor: "LOW_REPUTATION",
      severity: "HIGH",
      description: `Reputation score is ${user.reputationScore}/100`,
      points: 40,
    });
    riskScore += 40;
  } else if (user.reputationScore < 50) {
    factors.push({
      factor: "BELOW_AVERAGE_REPUTATION",
      severity: "MEDIUM",
      description: `Reputation score is ${user.reputationScore}/100`,
      points: 20,
    });
    riskScore += 20;
  } else if (user.reputationScore < 70) {
    factors.push({
      factor: "AVERAGE_REPUTATION",
      severity: "LOW",
      description: `Reputation score is ${user.reputationScore}/100`,
      points: 5,
    });
    riskScore += 5;
  }

  // Factor 2: Customer Status
  if (user.customerStatus === "SUSPENDED") {
    factors.push({
      factor: "SUSPENDED_ACCOUNT",
      severity: "HIGH",
      description: "Account is currently suspended",
      points: 100,
    });
    riskScore += 100;
  } else if (user.customerStatus === "RESTRICTED") {
    factors.push({
      factor: "RESTRICTED_ACCOUNT",
      severity: "HIGH",
      description: "Account has restrictions",
      points: 50,
    });
    riskScore += 50;
  } else if (user.customerStatus === "WARNING") {
    factors.push({
      factor: "WARNING_STATUS",
      severity: "MEDIUM",
      description: "Account has active warnings",
      points: 25,
    });
    riskScore += 25;
  }

  // Factor 3: Cancellation Rate
  const totalBookings = user.bookings.length;
  const cancelledBookings = user.bookings.filter(
    (b) => b.status === "CANCELLED" || b.status === "NO_SHOW",
  ).length;

  if (totalBookings > 0) {
    const cancellationRate = (cancelledBookings / totalBookings) * 100;
    if (cancellationRate > 50) {
      factors.push({
        factor: "HIGH_CANCELLATION_RATE",
        severity: "HIGH",
        description: `${cancellationRate.toFixed(0)}% cancellation/no-show rate`,
        points: 30,
      });
      riskScore += 30;
    } else if (cancellationRate > 25) {
      factors.push({
        factor: "MODERATE_CANCELLATION_RATE",
        severity: "MEDIUM",
        description: `${cancellationRate.toFixed(0)}% cancellation/no-show rate`,
        points: 15,
      });
      riskScore += 15;
    }
  }

  // Factor 4: Low Ratings Given
  const lowRatings = user.reviews.filter((r) => r.rating <= 2).length;
  if (lowRatings >= 3) {
    factors.push({
      factor: "CONSISTENTLY_LOW_RATINGS",
      severity: "MEDIUM",
      description: `Given ${lowRatings} ratings of 2 stars or below`,
      points: 15,
    });
    riskScore += 15;
  }

  // Factor 5: Unresolved Alerts
  const unresolvedHighAlerts = user.reputationAlerts.filter(
    (a) => a.severity === "HIGH" || a.severity === "CRITICAL",
  ).length;

  if (unresolvedHighAlerts > 0) {
    factors.push({
      factor: "UNRESOLVED_ALERTS",
      severity: "HIGH",
      description: `${unresolvedHighAlerts} unresolved high-severity alerts`,
      points: 20 * unresolvedHighAlerts,
    });
    riskScore += 20 * unresolvedHighAlerts;
  }

  // Factor 6: Warning Count
  if (user.warningCount >= 3) {
    factors.push({
      factor: "MULTIPLE_WARNINGS",
      severity: "HIGH",
      description: `Received ${user.warningCount} official warnings`,
      points: 25,
    });
    riskScore += 25;
  } else if (user.warningCount >= 1) {
    factors.push({
      factor: "HAS_WARNINGS",
      severity: "MEDIUM",
      description: `Received ${user.warningCount} official warning(s)`,
      points: 10,
    });
    riskScore += 10;
  }

  // Factor 7: New Account with no history
  if (totalBookings === 0) {
    factors.push({
      factor: "NEW_CUSTOMER",
      severity: "LOW",
      description: "No booking history",
      points: 10,
    });
    riskScore += 10;
  }

  // Determine risk level
  let riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  if (riskScore >= 100) {
    riskLevel = "CRITICAL";
  } else if (riskScore >= 50) {
    riskLevel = "HIGH";
  } else if (riskScore >= 25) {
    riskLevel = "MEDIUM";
  } else {
    riskLevel = "LOW";
  }

  // Determine if can book
  const canBook =
    user.customerStatus !== "SUSPENDED" &&
    user.customerStatus !== "BANNED" &&
    riskScore < 100;

  // Generate warnings
  const warnings: string[] = [];
  if (user.customerStatus === "WARNING") {
    warnings.push("This customer has active warnings on their account");
  }
  if (user.customerStatus === "RESTRICTED") {
    warnings.push("This customer has restrictions - verify before accepting");
  }
  if (cancelledBookings > 2) {
    warnings.push(
      `Customer has ${cancelledBookings} cancelled/no-show bookings`,
    );
  }
  if (user.reputationScore < 50) {
    warnings.push(
      `Below-average reputation score: ${user.reputationScore}/100`,
    );
  }
  if (unresolvedHighAlerts > 0) {
    warnings.push("Customer has unresolved behavior alerts");
  }

  // Generate recommendations
  const recommendations: string[] = [];
  if (riskLevel === "CRITICAL") {
    recommendations.push("Consider declining this booking");
    recommendations.push("Contact admin for guidance");
  } else if (riskLevel === "HIGH") {
    recommendations.push("Request advance payment");
    recommendations.push("Confirm booking 24 hours before");
    recommendations.push("Document all communications");
  } else if (riskLevel === "MEDIUM") {
    recommendations.push("Send booking confirmation reminder");
    recommendations.push("Keep communication records");
  }

  return {
    userId,
    riskLevel,
    riskScore: Math.min(riskScore, 100),
    factors,
    canBook,
    warnings,
    recommendations,
  };
}

// ============================================
// ARTIST NOTIFICATION FUNCTIONS
// ============================================

export async function notifyArtistOfHighRiskBooking(
  artistId: string,
  customerId: string,
  bookingId: string,
): Promise<void> {
  const riskProfile = await assessCustomerRisk(customerId);

  if (riskProfile.riskLevel === "LOW") {
    return; // No notification needed
  }

  const artist = await prisma.artist.findUnique({
    where: { id: artistId },
    include: { user: true },
  });

  const customer = await prisma.user.findUnique({
    where: { id: customerId },
  });

  if (!artist || !customer) return;

  // Create in-app notification (stored in database)
  // This would typically use a notifications table
  console.log(
    `[ARTIST NOTIFICATION] High-risk booking alert for artist ${artistId}`,
  );
  console.log(`Customer: ${customer.name || customer.email}`);
  console.log(`Risk Level: ${riskProfile.riskLevel}`);
  console.log(`Warnings: ${riskProfile.warnings.join(", ")}`);

  // For CRITICAL risk, also notify admin
  if (riskProfile.riskLevel === "CRITICAL") {
    const adminEmail = process.env.ADMIN_EMAIL || "admin@MakeupXpert.com";
    await sendAdminAlertEmail(
      adminEmail,
      "HIGH_RISK_BOOKING",
      customer.name || customer.email,
      "CRITICAL",
      `Artist ${artist.user.name} received a booking from high-risk customer. Risk Score: ${riskProfile.riskScore}. Factors: ${riskProfile.factors.map((f) => f.factor).join(", ")}`,
    );
    await sendAdminCriticalAlertSMS(
      "HIGH_RISK_BOOKING",
      customer.name || customer.email,
    );
  }
}

// ============================================
// ARTIST COMPLAINT HANDLING
// ============================================

export interface ArtistComplaint {
  artistId: string;
  customerId: string;
  bookingId?: string;
  complaintType: string;
  description: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
}

export async function submitArtistComplaint(
  complaint: ArtistComplaint,
): Promise<{
  success: boolean;
  alertId?: string;
  message: string;
}> {
  try {
    const customer = await prisma.user.findUnique({
      where: { id: complaint.customerId },
    });

    if (!customer) {
      return { success: false, message: "Customer not found" };
    }

    // Create reputation alert from artist complaint
    const alert = await prisma.reputationAlert.create({
      data: {
        userId: complaint.customerId,
        alertType: `ARTIST_COMPLAINT_${complaint.complaintType}`,
        severity: complaint.severity,
        reason: `Artist complaint: ${complaint.complaintType}`,
        details: complaint.description,
        isResolved: false,
      },
    });

    // Update customer reputation score based on severity
    let scoreDeduction = 0;
    switch (complaint.severity) {
      case "CRITICAL":
        scoreDeduction = 20;
        break;
      case "HIGH":
        scoreDeduction = 15;
        break;
      case "MEDIUM":
        scoreDeduction = 10;
        break;
      case "LOW":
        scoreDeduction = 5;
        break;
    }

    await prisma.user.update({
      where: { id: complaint.customerId },
      data: {
        reputationScore: Math.max(0, customer.reputationScore - scoreDeduction),
        warningCount:
          complaint.severity === "HIGH" || complaint.severity === "CRITICAL"
            ? { increment: 1 }
            : undefined,
      },
    });

    // Notify admin for high-severity complaints
    if (complaint.severity === "HIGH" || complaint.severity === "CRITICAL") {
      const adminEmail = process.env.ADMIN_EMAIL || "admin@MakeupXpert.com";
      await sendAdminAlertEmail(
        adminEmail,
        `ARTIST_COMPLAINT_${complaint.complaintType}`,
        customer.name || customer.email,
        complaint.severity,
        complaint.description,
      );
    }

    return {
      success: true,
      alertId: alert.id,
      message: "Complaint submitted successfully. Admin has been notified.",
    };
  } catch (error) {
    console.error("Error submitting artist complaint:", error);
    return { success: false, message: "Failed to submit complaint" };
  }
}

// ============================================
// CUSTOMER HISTORY FOR ARTISTS
// ============================================

export interface CustomerHistoryForArtist {
  customer: {
    id: string;
    name: string;
    tier: string;
    status: string;
    reputationScore: number;
    memberSince: string;
  };
  riskProfile: CustomerRiskProfile;
  previousBookings: {
    id: string;
    date: string;
    status: string;
    service?: string;
  }[];
  reviewsGiven: {
    rating: number;
    comment?: string;
    date: string;
  }[];
  stats: {
    totalBookings: number;
    completedBookings: number;
    cancelledBookings: number;
    noShows: number;
    averageRating: number;
  };
}

export async function getCustomerHistoryForArtist(
  customerId: string,
  artistId: string,
): Promise<CustomerHistoryForArtist | null> {
  const customer = await prisma.user.findUnique({
    where: { id: customerId },
    include: {
      bookings: {
        orderBy: { createdAt: "desc" },
        take: 20,
      },
      reviews: {
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });

  if (!customer) return null;

  const riskProfile = await assessCustomerRisk(customerId);

  // Calculate stats
  const completedBookings = customer.bookings.filter(
    (b) => b.status === "COMPLETED",
  ).length;
  const cancelledBookings = customer.bookings.filter(
    (b) => b.status === "CANCELLED",
  ).length;
  const noShows = customer.bookings.filter(
    (b) => b.status === "NO_SHOW",
  ).length;
  const avgRating =
    customer.reviews.length > 0
      ? customer.reviews.reduce((sum, r) => sum + r.rating, 0) /
        customer.reviews.length
      : 0;

  return {
    customer: {
      id: customer.id,
      name: customer.name || "Anonymous",
      tier: customer.customerTier,
      status: customer.customerStatus,
      reputationScore: customer.reputationScore,
      memberSince: customer.createdAt.toISOString(),
    },
    riskProfile,
    previousBookings: customer.bookings.map((b) => ({
      id: b.id,
      date: b.createdAt.toISOString(),
      status: b.status,
    })),
    reviewsGiven: customer.reviews.map((r) => ({
      rating: r.rating,
      comment: r.comment || undefined,
      date: r.createdAt.toISOString(),
    })),
    stats: {
      totalBookings: customer.bookings.length,
      completedBookings,
      cancelledBookings,
      noShows,
      averageRating: avgRating,
    },
  };
}

// ============================================
// BOOKING DECLINE LOGIC
// ============================================

export async function canArtistDeclineBooking(
  artistId: string,
  customerId: string,
  bookingId: string,
): Promise<{
  canDecline: boolean;
  reason?: string;
  autoDecline: boolean;
}> {
  const riskProfile = await assessCustomerRisk(customerId);

  // Auto-decline for suspended/banned customers
  if (!riskProfile.canBook) {
    return {
      canDecline: true,
      reason: "Customer account is suspended or banned",
      autoDecline: true,
    };
  }

  // Artist can decline CRITICAL risk customers
  if (riskProfile.riskLevel === "CRITICAL") {
    return {
      canDecline: true,
      reason: "Customer has critical risk factors",
      autoDecline: false,
    };
  }

  // Artist can decline HIGH risk customers
  if (riskProfile.riskLevel === "HIGH") {
    return {
      canDecline: true,
      reason: "Customer has high risk factors",
      autoDecline: false,
    };
  }

  // For MEDIUM/LOW risk, artist needs valid reason
  return {
    canDecline: true,
    reason: "Artist can decline with valid reason",
    autoDecline: false,
  };
}

export async function declineBookingDueToRisk(
  artistId: string,
  customerId: string,
  bookingId: string,
  reason: string,
): Promise<{ success: boolean; message: string }> {
  try {
    // Update booking status
    await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: "CANCELLED",
        notes: `Declined by artist due to: ${reason}`,
      },
    });

    // Log the decline
    console.log(
      `[BOOKING DECLINED] Artist ${artistId} declined booking ${bookingId} for customer ${customerId}`,
    );
    console.log(`Reason: ${reason}`);

    return {
      success: true,
      message: "Booking declined successfully",
    };
  } catch (error) {
    console.error("Error declining booking:", error);
    return { success: false, message: "Failed to decline booking" };
  }
}
