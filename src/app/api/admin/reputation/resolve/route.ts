import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { 
  verifyAdminAccess, 
  auditLog, 
  validationErrorResponse 
} from "@/lib/admin-utils";
import { resolveAlertSchema } from "@/lib/validations/admin";
import { getClientIp } from "@/lib/rate-limit";

// POST /api/admin/reputation/resolve
export async function POST(request: NextRequest) {
  const auth = await verifyAdminAccess(request, "admin-write");
  if (!auth.success) return auth.response;

  try {
    const body = await request.json();
    
    // Validate request
    const validation = resolveAlertSchema.safeParse(body);
    if (!validation.success) {
      return validationErrorResponse(validation.error);
    }
    
    const { alertId, action, notes } = validation.data;

    // Fetch alert to get user info for potential action
    const alert = await prisma.reputationAlert.findUnique({
      where: { id: alertId },
      include: { user: { select: { id: true, name: true } } },
    });

    if (!alert) {
      return NextResponse.json({ error: "Alert not found" }, { status: 404 });
    }

    if (alert.isResolved) {
      return NextResponse.json(
        { error: "Alert is already resolved" },
        { status: 400 }
      );
    }

    // Update alert
    const updatedAlert = await prisma.reputationAlert.update({
      where: { id: alertId },
      data: {
        isResolved: true,
        resolvedAt: new Date(),
        resolvedBy: auth.adminId,
        resolutionNotes: notes || `Resolved by admin with action: ${action || "DISMISS"}`,
        actionTaken: action || "DISMISS",
      },
    });

    // If action requires customer status update
    if (action && action !== "DISMISS" && alert.userId) {
      const statusMap: Record<string, string> = {
        "WARN": "WARNING",
        "RESTRICT": "RESTRICTED",
        "SUSPEND": "SUSPENDED",
        "BAN": "BANNED",
      };

      if (statusMap[action]) {
        await prisma.user.update({
          where: { id: alert.userId },
          data: {
            customerStatus: statusMap[action],
            warningCount: action === "WARN" ? { increment: 1 } : undefined,
            lastWarningDate: action === "WARN" ? new Date() : undefined,
          },
        });
      }
    }

    // Audit log
    auditLog({
      action: "alert_resolved",
      adminId: auth.adminId,
      targetId: alertId,
      targetType: "alert",
      details: { 
        alertType: alert.alertType,
        action: action || "DISMISS",
        userId: alert.userId,
        userName: alert.user?.name,
      },
      ip: getClientIp(request),
    });

    return NextResponse.json({
      success: true,
      alert: updatedAlert,
      message: "Alert resolved successfully",
    });
  } catch (error) {
    console.error("Error resolving alert:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
