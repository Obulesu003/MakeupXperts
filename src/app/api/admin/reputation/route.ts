import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyAdminAccess, paginationMeta } from "@/lib/admin-utils";
import { paginationSchema } from "@/lib/validations/admin";
import { z } from "zod";

const filterSchema = z.object({
  filter: z.enum(["all", "unresolved", "critical", "high"]).default("unresolved"),
});

// GET /api/admin/reputation
export async function GET(request: NextRequest) {
  const auth = await verifyAdminAccess(request, "admin-read");
  if (!auth.success) return auth.response;

  try {
    const searchParams = request.nextUrl.searchParams;
    
    // Parse filters and pagination
    const filterResult = filterSchema.safeParse({
      filter: searchParams.get("filter"),
    });
    const filter = filterResult.success ? filterResult.data.filter : "unresolved";
    
    const pagination = paginationSchema.safeParse({
      page: searchParams.get("page"),
      limit: searchParams.get("limit"),
    });
    const { page, limit } = pagination.success ? pagination.data : { page: 1, limit: 50 };

    // Build query based on filter
    const whereClause: any = {};
    if (filter === "unresolved") {
      whereClause.isResolved = false;
    } else if (filter === "critical") {
      whereClause.severity = "CRITICAL";
      whereClause.isResolved = false;
    } else if (filter === "high") {
      whereClause.severity = { in: ["CRITICAL", "HIGH"] };
      whereClause.isResolved = false;
    }

    // Fetch alerts with user info
    const [alerts, total] = await Promise.all([
      prisma.reputationAlert.findMany({
        where: whereClause,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              customerTier: true,
              customerStatus: true,
              reputationScore: true,
              totalBookings: true,
              totalSpent: true,
            },
          },
        },
        orderBy: [{ severity: "desc" }, { createdAt: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.reputationAlert.count({ where: whereClause }),
    ]);

    // Calculate stats
    const stats = await calculateDashboardStats();

    return NextResponse.json({
      success: true,
      data: alerts,
      stats,
      pagination: paginationMeta(page, limit, total),
    });
  } catch (error) {
    console.error("Error fetching reputation data:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

async function calculateDashboardStats() {
  const [
    totalAlerts,
    unresolvedAlerts,
    criticalAlerts,
    highAlerts,
    suspendedCustomers,
    warningCustomers,
    avgScore,
  ] = await Promise.all([
    prisma.reputationAlert.count(),
    prisma.reputationAlert.count({ where: { isResolved: false } }),
    prisma.reputationAlert.count({
      where: { severity: "CRITICAL", isResolved: false },
    }),
    prisma.reputationAlert.count({
      where: { severity: "HIGH", isResolved: false },
    }),
    prisma.user.count({
      where: { customerStatus: "SUSPENDED", role: "CUSTOMER" },
    }),
    prisma.user.count({
      where: { customerStatus: "WARNING", role: "CUSTOMER" },
    }),
    prisma.user.aggregate({
      where: { role: "CUSTOMER" },
      _avg: { reputationScore: true },
    }),
  ]);

  return {
    totalAlerts,
    unresolvedAlerts,
    criticalAlerts,
    highAlerts,
    suspendedCustomers,
    warningCustomers,
    avgReputationScore: avgScore._avg.reputationScore || 0,
  };
}
