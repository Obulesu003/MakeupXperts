import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { 
  verifyArtistAccess,
  getClientIp 
} from "@/lib/artist-utils";
import { rateLimit } from "@/lib/rate-limit";
import { uuidOrCuidSchema } from "@/lib/validations/artist";

// GET - Fetch artist analytics
export async function GET(req: NextRequest) {
  try {
    // Unified auth + rate limiting
    const auth = await verifyArtistAccess(req, "artist-read");
    if (!auth.success) return auth.response;

    const artist = await prisma.artist.findUnique({
      where: { userId: auth.userId },
      select: {
        id: true,
        profileViews: true,
        inquiryCount: true,
        featured: true,
        createdAt: true,
        _count: { select: { bookings: true, reviews: true } },
      },
    });

    if (!artist) {
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });
    }

    // Calculate earnings
    const earnings = await prisma.booking.aggregate({
      where: {
        artistId: artist.id,
        paymentStatus: "PAID",
      },
      _sum: { artistEarning: true },
      _count: true,
    });

    // Parse Date Range
    const { searchParams } = new URL(req.url);
    const fromParam = searchParams.get("from");
    const toParam = searchParams.get("to");

    const endDate = toParam ? new Date(toParam) : new Date();
    const startDate = fromParam ? new Date(fromParam) : new Date();

    if (!fromParam) {
      startDate.setMonth(endDate.getMonth() - 5);
      startDate.setDate(1);
    }

    endDate.setHours(23, 59, 59, 999);

    // Determine grouping
    const dayDiff = Math.ceil(
      (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24),
    );
    const isDaily = dayDiff <= 35;

    // Fetch Recent Bookings in Range (limited)
    const recentBookings = await prisma.booking.findMany({
      where: {
        artistId: artist.id,
        createdAt: { gte: startDate, lte: endDate },
      },
      select: {
        id: true,
        createdAt: true,
        status: true,
        artistEarning: true,
        serviceType: true,
        customer: { select: { name: true, email: true } },
        amount: true,
      },
      orderBy: { createdAt: "desc" },
      take: 500, // Cap data for performance
    });

    // Aggregate Trend
    const trendMap = new Map<string, number>();

    if (isDaily) {
      for (
        let d = new Date(startDate);
        d <= endDate;
        d.setDate(d.getDate() + 1)
      ) {
        const key = d.toISOString().split("T")[0];
        trendMap.set(key, 0);
      }
    } else {
      const d = new Date(startDate);
      d.setDate(1);
      while (d <= endDate) {
        const key = `${d.getFullYear()}-${d.getMonth()}`;
        trendMap.set(key, 0);
        d.setMonth(d.getMonth() + 1);
      }
    }

    recentBookings.forEach((b) => {
      const d = new Date(b.createdAt);
      let key = "";
      if (isDaily) {
        key = d.toISOString().split("T")[0];
      } else {
        key = `${d.getFullYear()}-${d.getMonth()}`;
      }
      if (trendMap.has(key)) trendMap.set(key, (trendMap.get(key) || 0) + 1);
      else if (!isDaily) trendMap.set(key, (trendMap.get(key) || 0) + 1);
    });

    const monthlyTrend = Array.from(trendMap.entries())
      .map(([key, count]) => {
        let label = "";
        let fullDate = "";
        if (isDaily) {
          const date = new Date(key);
          label = date.toLocaleDateString("en-US", {
            day: "numeric",
            month: "short",
          });
          fullDate = key;
        } else {
          const [year, month] = key.split("-");
          const date = new Date(parseInt(year), parseInt(month), 1);
          label = date.toLocaleDateString("en-US", { month: "short" });
          fullDate = date.toISOString();
        }
        return { month: label, count, fullDate };
      })
      .sort(
        (a, b) =>
          new Date(a.fullDate).getTime() - new Date(b.fullDate).getTime(),
      );

    // Metrics based on Range
    const completed = recentBookings.filter(
      (b) => b.status === "COMPLETED",
    ).length;
    const totalForRate = recentBookings.filter(
      (b) => b.status === "COMPLETED" || b.status === "CANCELLED",
    ).length;
    const completionRate =
      totalForRate > 0 ? ((completed / totalForRate) * 100).toFixed(0) : 100;

    const earningsInRange = recentBookings.reduce(
      (acc, curr) => acc + Number(curr.artistEarning || 0),
      0,
    );
    const avgBookingValue =
      recentBookings.length > 0
        ? Math.round(earningsInRange / recentBookings.length)
        : 0;

    // Revenue by Service (Range)
    const serviceRevenueMap: Record<string, number> = {};
    recentBookings.forEach((b) => {
      if (["COMPLETED", "CONFIRMED", "PAID"].includes(b.status)) {
        const val = Number(b.artistEarning || 0);
        serviceRevenueMap[b.serviceType] =
          (serviceRevenueMap[b.serviceType] || 0) + val;
      }
    });
    const revenueByService = Object.entries(serviceRevenueMap)
      .map(([name, value]) => ({
        name,
        value,
      }))
      .sort((a, b) => b.value - a.value);

    // Global Stats (Lead Time, Returning, Top Services)
    const allBookings = await prisma.booking.findMany({
      where: { artistId: artist.id },
      select: {
        createdAt: true,
        eventDate: true,
        customerId: true,
        status: true,
        serviceType: true,
      },
      take: 1000, // Cap for performance
    });

    // Lead Time
    let totalLeadDays = 0;
    let leadCount = 0;
    allBookings.forEach((b) => {
      if (["CONFIRMED", "COMPLETED"].includes(b.status)) {
        const diffTime = Math.abs(
          new Date(b.eventDate).getTime() - new Date(b.createdAt).getTime(),
        );
        totalLeadDays += Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        leadCount++;
      }
    });
    const avgLeadTime =
      leadCount > 0 ? Math.round(totalLeadDays / leadCount) : 0;

    // Returning Rate
    const customerCounts: Record<string, number> = {};
    allBookings.forEach((b) => {
      if (b.customerId)
        customerCounts[b.customerId] = (customerCounts[b.customerId] || 0) + 1;
    });
    const returningCustomers = Object.values(customerCounts).filter(
      (c) => c > 1,
    ).length;
    const totalUniqueCustomers = Object.keys(customerCounts).length;
    const returningRate =
      totalUniqueCustomers > 0
        ? Math.round((returningCustomers / totalUniqueCustomers) * 100)
        : 0;

    // Top Services
    const serviceCounts: Record<string, number> = {};
    allBookings.forEach((b) => {
      if (b.serviceType)
        serviceCounts[b.serviceType] = (serviceCounts[b.serviceType] || 0) + 1;
    });
    const topServices = Object.entries(serviceCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 3);

    // Rating (Global)
    const reviews = await prisma.review.aggregate({
      where: { artistId: artist.id },
      _avg: { rating: true },
      _count: true,
    });

    const totalEarningsVal = Number(earnings._sum.artistEarning || 0);

    return NextResponse.json({
      profileViews: artist.profileViews,
      inquiryCount: artist.inquiryCount,
      totalBookings: artist._count.bookings,
      totalReviews: artist._count.reviews,
      averageRating: reviews._avg.rating || 0,
      totalEarnings: totalEarningsVal,
      completedBookings: earnings._count,
      featured: artist.featured,
      memberSince: artist.createdAt,
      monthlyTrend,
      avgBookingValue,
      completionRate,
      revenueByService,
      avgLeadTime,
      returningRate,
      topServices,
      transactions: recentBookings.slice(0, 50), // Limit for response size
    });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 },
    );
  }
}

// POST - Increment view count (called when profile is viewed)
export async function POST(req: NextRequest) {
  try {
    // Specialized rate limiting to prevent view inflation
    const ip = getClientIp(req);
    const { allowed } = await rateLimit(ip, "artist-read");
    if (!allowed) {
      // Silently succeed to not reveal rate limiting
      return NextResponse.json({ success: true });
    }

    const { artistId, type } = await req.json();

    // Validate artistId format
    if (!artistId) {
      return NextResponse.json(
        { error: "Artist ID required" },
        { status: 400 },
      );
    }

    try {
      uuidOrCuidSchema.parse(artistId);
    } catch {
      return NextResponse.json(
        { error: "Invalid artist ID format" },
        { status: 400 }
      );
    }

    // Validate type
    if (!type || !["view", "inquiry"].includes(type)) {
      return NextResponse.json(
        { error: "Invalid tracking type" },
        { status: 400 }
      );
    }

    // Verify artist exists
    const artist = await prisma.artist.findUnique({
      where: { id: artistId },
      select: { id: true },
    });

    if (!artist) {
      return NextResponse.json({ success: true }); // Silent fail for non-existent
    }

    if (type === "view") {
      await prisma.artist.update({
        where: { id: artistId },
        data: { profileViews: { increment: 1 } },
      });
    } else if (type === "inquiry") {
      await prisma.artist.update({
        where: { id: artistId },
        data: { inquiryCount: { increment: 1 } },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error tracking analytics:", error);
    return NextResponse.json({ error: "Failed to track" }, { status: 500 });
  }
}
