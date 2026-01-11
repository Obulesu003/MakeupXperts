import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyAdminAccess } from "@/lib/admin-utils";

// GET /api/admin/analytics
export async function GET(request: NextRequest) {
  const auth = await verifyAdminAccess(request, "admin-read");
  if (!auth.success) return auth.response;

  try {
    const searchParams = request.nextUrl.searchParams;
    const periodDays = parseInt(searchParams.get("period") || "30");
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - periodDays);

    // Fetch core metrics
    const [
      totalArtists,
      pendingArtists,
      totalCustomers,
      totalBookingsCount,
      revenueStats,
      recentBookings
    ] = await Promise.all([
      // 1. Artist Counts
      prisma.artist.count({ where: { status: "APPROVED" } }),
      prisma.artist.count({ where: { status: "PENDING" } }),
      
      // 2. Customer Count
      prisma.user.count({ where: { role: "CUSTOMER" } }),

      // 3. Total Bookings
      prisma.booking.count(),

      // 4. Revenue Stats (Total Volume)
      prisma.booking.aggregate({
        where: {
          status: { in: ["COMPLETED", "PAID"] }
        },
        _sum: { amount: true }
      }),

      // 5. Recent Activity (Latest 10 Bookings)
      prisma.booking.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        include: {
          customer: { select: { name: true, email: true } },
          artist: { select: { fullName: true } }
        }
      })
    ]);

    // Financial calculations
    const totalVolume = Number(revenueStats._sum.amount || 0);
    const platformCommissionRate = 0.20; // 20%
    const platformRevenue = totalVolume * platformCommissionRate; 
    // Gross volume usually implies the same as total volume in this simple model, 
    // or arguably totalVolume is GMV.
    
    // Prepare Charts Data (Monthly Revenue & Bookings for last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5); // 6 months incl current
    sixMonthsAgo.setDate(1);

    const periodBookings = await prisma.booking.findMany({
      where: { createdAt: { gte: sixMonthsAgo } },
      select: { createdAt: true, amount: true, status: true }
    });

    const chartsMap = new Map<string, { month: string; revenue: number; bookings: number }>();
    
    // Init months
    for (let i = 0; i < 6; i++) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        chartsMap.set(key, { 
            month: d.toLocaleString('default', { month: 'short' }), 
            revenue: 0, 
            bookings: 0 
        });
    }

    periodBookings.forEach(b => {
        const d = new Date(b.createdAt);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        if (chartsMap.has(key)) {
            const entry = chartsMap.get(key)!;
            entry.bookings++;
            if (["COMPLETED", "PAID"].includes(b.status)) {
                entry.revenue += Number(b.amount);
            }
        }
    });

    const chartData = Array.from(chartsMap.values()).reverse();

    // Mapping for Frontend Structure
    const analyticsData = {
      financials: {
        totalVolume,
        totalGrossVolume: totalVolume,
        platformRevenue
      },
      users: {
        artists: totalArtists,
        pendingApprovals: pendingArtists,
        customers: totalCustomers
      },
      charts: {
        revenue: chartData.map(d => ({ name: d.month, value: d.revenue })),
        bookings: chartData.map(d => ({ name: d.month, value: d.bookings }))
      },
      recentActivity: recentBookings.map(b => ({
        id: b.id,
        description: `Booking by ${b.customer.name} with ${b.artist.fullName}`,
        time: b.createdAt.toISOString(), // Frontend RecentActivity likely assumes a relative time string or date
        type: "booking",
        amount: b.amount
      }))
    };

    return NextResponse.json(analyticsData);

  } catch (error) {
    console.error("Error fetching analytics:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
