import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import {
  sendReputationWarningEmail,
  sendAdminAlertEmail,
} from "@/lib/emailNotifications";
import {
  sendAccountSuspendedSMS,
  sendReputationWarningSMS,
} from "@/lib/smsNotifications";

// POST /api/admin/reputation/status
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user is admin
    const adminUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true, email: true },
    });

    if (adminUser?.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden - Admin access required" },
        { status: 403 },
      );
    }

    const body = await request.json();
    const { userId, status, reason } = body;

    if (!userId || !status) {
      return NextResponse.json(
        { error: "User ID and status are required" },
        { status: 400 },
      );
    }

    const validStatuses = [
      "ACTIVE",
      "WARNING",
      "RESTRICTED",
      "SUSPENDED",
      "BANNED",
    ];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    // Get current user info
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        customerStatus: true,
        reputationScore: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const previousStatus = user.customerStatus;

    // Update user status
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        customerStatus: status,
        warningCount: status === "WARNING" ? { increment: 1 } : undefined,
        lastWarningDate: status === "WARNING" ? new Date() : undefined,
      },
    });

    // Create alert for status change
    await prisma.reputationAlert.create({
      data: {
        userId,
        alertType: "STATUS_CHANGE",
        severity:
          status === "SUSPENDED" || status === "BANNED" ? "CRITICAL" : "MEDIUM",
        reason: `Customer status changed from ${previousStatus} to ${status}`,
        details: reason || `Changed by admin: ${session.user.email}`,
        isResolved: true,
        resolvedAt: new Date(),
      },
    });

    // Send notifications based on status
    if (status === "WARNING" || status === "RESTRICTED") {
      // Send warning email
      await sendReputationWarningEmail(
        user.email,
        user.name || "Customer",
        user.reputationScore,
        reason || `Your account status has been changed to ${status}`,
      );

      // Send warning SMS if phone available
      if (user.phone) {
        await sendReputationWarningSMS(
          user.phone,
          user.name || "Customer",
          user.reputationScore,
        );
      }
    }

    if (status === "SUSPENDED" || status === "BANNED") {
      // Send suspension email
      await sendReputationWarningEmail(
        user.email,
        user.name || "Customer",
        user.reputationScore,
        `Your account has been ${status.toLowerCase()} due to policy violations. Please contact support for more information.`,
      );

      // Send suspension SMS if phone available
      if (user.phone) {
        await sendAccountSuspendedSMS(user.phone, user.name || "Customer");
      }
    }

    return NextResponse.json({
      success: true,
      user: updatedUser,
      message: `Customer status updated to ${status}`,
      previousStatus,
      newStatus: status,
    });
  } catch (error) {
    console.error("Error updating customer status:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
