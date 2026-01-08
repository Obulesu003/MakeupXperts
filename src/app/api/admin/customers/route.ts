import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { 
  verifyAdminAccess, 
  auditLog, 
  paginationMeta 
} from "@/lib/admin-utils";
import { customerFilterSchema, paginationSchema } from "@/lib/validations/admin";
import { getClientIp } from "@/lib/rate-limit";

// GET - Fetch all customers with pagination
export async function GET(req: NextRequest) {
  const auth = await verifyAdminAccess(req, "admin-read");
  if (!auth.success) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    
    // Parse filters and pagination
    const filters = customerFilterSchema.safeParse({
      status: searchParams.get("status"),
      search: searchParams.get("search"),
    });
    
    const pagination = paginationSchema.safeParse({
      page: searchParams.get("page"),
      limit: searchParams.get("limit"),
    });
    
    const { page, limit } = pagination.success ? pagination.data : { page: 1, limit: 20 };
    const { status, search } = filters.success ? filters.data : {};

    const where: any = {
      role: "CUSTOMER",
    };

    if (status) {
      where.customerStatus = status;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { phone: { contains: search } },
      ];
    }

    const [customers, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          createdAt: true,
          customerTier: true,
          customerStatus: true,
          reputationScore: true,
          totalBookings: true,
          totalSpent: true,
          loyaltyPointsBalance: true,
          _count: { select: { bookings: true, reviews: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    return NextResponse.json({
      data: customers,
      pagination: paginationMeta(page, limit, total),
    });
  } catch (error) {
    console.error("Error fetching customers:", error);
    return NextResponse.json(
      { error: "Failed to fetch customers" },
      { status: 500 },
    );
  }
}

// DELETE - Ban customer (Soft Delete)
export async function DELETE(req: NextRequest) {
  const auth = await verifyAdminAccess(req, "admin-delete");
  if (!auth.success) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Customer ID required" },
        { status: 400 },
      );
    }

    // Verify customer exists and is actually a customer
    const customer = await prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true, name: true },
    });

    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    if (customer.role !== "CUSTOMER") {
      return NextResponse.json(
        { error: "Cannot ban non-customer users" },
        { status: 400 }
      );
    }

    // Soft delete: Ban the user instead of removing record
    await prisma.user.update({
      where: { id },
      data: {
        customerStatus: "BANNED",
        isFlagged: true,
        lockedUntil: new Date(Date.now() + 100 * 365 * 24 * 60 * 60 * 1000), // Lock for 100 years
      },
    });

    // Audit log
    auditLog({
      action: "customer_banned",
      adminId: auth.adminId,
      targetId: id,
      targetType: "customer",
      details: { customerName: customer.name },
      ip: getClientIp(req),
    });

    return NextResponse.json({
      success: true,
      message: "Customer has been banned/archived.",
    });
  } catch (error) {
    console.error("Error banning customer:", error);
    return NextResponse.json(
      { error: "Failed to ban customer" },
      { status: 500 },
    );
  }
}
