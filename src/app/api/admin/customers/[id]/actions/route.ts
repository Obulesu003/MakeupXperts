import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { 
  verifyAdminAccess, 
  auditLog, 
  validationErrorResponse,
  isValidId,
  invalidIdResponse 
} from "@/lib/admin-utils";
import { customerActionSchema } from "@/lib/validations/admin";
import { getClientIp } from "@/lib/rate-limit";

export async function PATCH(
  req: NextRequest,
  props: { params: Promise<{ id: string }> },
) {
  const params = await props.params;
  const auth = await verifyAdminAccess(req, "admin-write");
  if (!auth.success) return auth.response;

  const customerId = params.id;
  
  if (!isValidId(customerId)) {
    return invalidIdResponse("Customer ID");
  }
  
  try {
    const body = await req.json();
    
    // Validate request
    const validation = customerActionSchema.safeParse(body);
    if (!validation.success) {
      return validationErrorResponse(validation.error);
    }
    
    const { action, value, note } = validation.data;

    // Verify customer exists
    const customer = await prisma.user.findUnique({
      where: { id: customerId },
      select: { id: true, name: true, role: true, customerStatus: true },
    });

    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    if (customer.role !== "CUSTOMER") {
      return NextResponse.json(
        { error: "Target user is not a customer" },
        { status: 400 }
      );
    }

    let auditAction: "customer_status_changed" | "customer_points_adjusted" | "customer_warned" = "customer_status_changed";
    const auditDetails: Record<string, any> = { customerName: customer.name };

    if (action === "UPDATE_NOTE") {
      await prisma.user.update({
        where: { id: customerId },
        data: { adminNotes: String(value || "") },
      });
      auditDetails.note = "updated";
    } else if (action === "UPDATE_STATUS") {
      const validStatuses = ["ACTIVE", "WARNING", "RESTRICTED", "SUSPENDED", "BANNED"];
      if (!validStatuses.includes(String(value))) {
        return NextResponse.json(
          { error: `Invalid status. Must be one of: ${validStatuses.join(", ")}` },
          { status: 400 }
        );
      }
      
      await prisma.user.update({
        where: { id: customerId },
        data: { 
          customerStatus: String(value),
          // If banning, set lock
          lockedUntil: value === "BANNED" 
            ? new Date(Date.now() + 100 * 365 * 24 * 60 * 60 * 1000)
            : value === "ACTIVE" ? null : undefined,
        },
      });
      
      auditDetails.oldStatus = customer.customerStatus;
      auditDetails.newStatus = value;
      
      if (value === "WARNING") {
        auditAction = "customer_warned";
      }
    } else if (action === "ADJUST_POINTS") {
      const points = parseInt(String(value));
      if (isNaN(points)) {
        return NextResponse.json({ error: "Invalid points value" }, { status: 400 });
      }

      await prisma.$transaction([
        prisma.user.update({
          where: { id: customerId },
          data: { loyaltyPointsBalance: { increment: points } },
        }),
        prisma.loyaltyPoint.create({
          data: {
            userId: customerId,
            points: points,
            type: "ADMIN_ADJUSTMENT",
            reason: note || "Manual adjustment by admin",
          },
        }),
      ]);
      
      auditAction = "customer_points_adjusted";
      auditDetails.points = points;
      auditDetails.reason = note;
    }

    // Audit log
    auditLog({
      action: auditAction,
      adminId: auth.adminId,
      targetId: customerId,
      targetType: "customer",
      details: auditDetails,
      ip: getClientIp(req),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Customer Action Error:", error);
    return NextResponse.json(
      { error: "Failed to perform action" },
      { status: 500 },
    );
  }
}
