import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const startDateParam = searchParams.get("startDate");
    const endDateParam = searchParams.get("endDate");

    // Default to last 30 days if no range provided
    const endDate = endDateParam ? new Date(endDateParam) : new Date();
    const startDate = startDateParam
      ? new Date(startDateParam)
      : new Date(new Date().setDate(endDate.getDate() - 30));

    // 1. Fetch MAIN bookings (for Revenue, Trends, Service Mix)
    const bookings = await prisma.booking.findMany({
      where: {
        paymentStatus: "PAID",
        createdAt: { gte: startDate, lte: endDate },
      },
      include: {
        artist: { select: { id: true, fullName: true, city: true } },
        review: { select: { rating: true } },
      },
      orderBy: { createdAt: "asc" },
    });

    // 2. Fetch Forecast & Lost Revenue
    const forecastBookings = await prisma.booking.findMany({
      where: {
        paymentStatus: { in: ["UNPAID"] }, // Pending potential revenue
        status: { in: ["PENDING", "CONFIRMED"] },
        createdAt: { gte: startDate, lte: endDate },
      },
      select: { amount: true },
    });

    const cancelledBookings = await prisma.booking.findMany({
      where: {
        status: "CANCELLED",
        createdAt: { gte: startDate, lte: endDate },
      },
      select: { amount: true },
    });

    // A. Summary Metrics
    const totalRevenue = bookings.reduce((sum, b) => sum + Number(b.amount), 0);
    const totalCommission = bookings.reduce((sum, b) => sum + Number(b.commission), 0);
    const totalBookings = bookings.length;
    const avgBookingValue =
      totalBookings > 0 ? totalRevenue / totalBookings : 0;

    // B. Trend Data (Daily)
    const trendMap = new Map<
      string,
      { date: string; revenue: number; bookings: number }
    >();

    // Initialize map for range (optional, skipping for brevity, just mapping existing data)
    bookings.forEach((b) => {
      const dateKey = b.createdAt.toISOString().split("T")[0];
      if (!trendMap.has(dateKey)) {
        trendMap.set(dateKey, { date: dateKey, revenue: 0, bookings: 0 });
      }
      const entry = trendMap.get(dateKey)!;
      entry.revenue += Number(b.amount);
      entry.bookings += 1;
    });

    // Sort by date
    const trendData = Array.from(trendMap.values()).sort((a, b) =>
      a.date.localeCompare(b.date),
    );

    // C. Service Mix
    const serviceMap = new Map<string, number>();
    bookings.forEach((b) => {
      const type = b.serviceType || "Unknown";
      serviceMap.set(type, (serviceMap.get(type) || 0) + Number(b.amount));
    });

    const serviceMix = Array.from(serviceMap.entries())
      .map(([name, value]) => ({
        name,
        value,
        percentage: totalRevenue > 0 ? (value / totalRevenue) * 100 : 0,
      }))
      .sort((a, b) => b.value - a.value);

    // D. Artist Matrix (Revenue vs Rating)
    interface ArtistStat {
      id: string;
      name: string;
      revenue: number;
      count: number;
      totalRating: number;
      reviewCount: number;
    }

    const artistStats: Record<string, ArtistStat> = {};
    bookings.forEach((b) => {
      if (!artistStats[b.artistId]) {
        artistStats[b.artistId] = {
          id: b.artistId,
          name: b.artist.fullName,
          revenue: 0,
          count: 0,
          totalRating: 0,
          reviewCount: 0,
        };
      }
      artistStats[b.artistId].revenue += Number(b.amount);
      artistStats[b.artistId].count += 1;

      if (b.review) {
        artistStats[b.artistId].totalRating += b.review.rating;
        artistStats[b.artistId].reviewCount += 1;
      }
    });

    const artistMatrix = Object.values(artistStats)
      .map((stat) => ({
        id: stat.id,
        name: stat.name,
        revenue: stat.revenue,
        count: stat.count,
        rating:
          stat.reviewCount > 0
            ? (stat.totalRating / stat.reviewCount).toFixed(1)
            : "N/A",
      }))
      .sort((a, b) => b.revenue - a.revenue);

    // E. Advanced Insights
    const projectedRevenue = forecastBookings.reduce(
      (sum, b) => sum + Number(b.amount),
      0,
    );
    const lostRevenue = cancelledBookings.reduce((sum, b) => sum + Number(b.amount), 0);

    return NextResponse.json({
      summary: {
        totalRevenue,
        totalCommission,
        totalBookings,
        avgBookingValue,
        projectedRevenue,
        lostRevenue,
      },
      trendData,
      serviceMix,
      artistMatrix: artistMatrix.slice(0, 50), // Top 50
    });
  } catch (error) {
    console.error("Revenue Report Error:", error);
    return NextResponse.json(
      { error: "Failed to generate report" },
      { status: 500 },
    );
  }
}
