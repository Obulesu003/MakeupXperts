import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  props: { params: Promise<{ id: string }> },
) {
  const params = await props.params;
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const artistId = params.id;
  if (!artistId) {
    return NextResponse.json({ error: "Artist ID required" }, { status: 400 });
  }

  try {
    // 1. Fetch Artist Basic Info
    const artist = await prisma.artist.findUnique({
      where: { id: artistId },
      include: {
        user: {
          select: { email: true, profilePicture: true, createdAt: true },
        },
        _count: { select: { bookings: true, reviews: true } },
      },
    });

    if (!artist) {
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });
    }

    // 2. Fetch All Bookings (for aggregation)
    // In a real large-scale app, we would use raw SQL or aggregate queries for performance.
    // Given the scale here, fetching specific fields is fine.
    const bookings = await prisma.booking.findMany({
      where: { artistId: artistId },
      select: {
        id: true,
        amount: true,
        commission: true,
        artistEarning: true,
        status: true,
        createdAt: true,
        serviceType: true,
        customerId: true,
        paymentStatus: true,
      },
      orderBy: { createdAt: "desc" },
    });

    // 3. Calculate Financial Metrics
    const completedBookings = bookings.filter((b) => b.status === "COMPLETED");
    const totalRevenue = completedBookings.reduce(
      (sum, b) => sum + Number(b.artistEarning || 0),
      0,
    );
    const totalCommission = completedBookings.reduce(
      (sum, b) => sum + Number(b.commission || 0),
      0,
    );
    const pendingRevenue = bookings
      .filter(
        (b) =>
          b.status === "CONFIRMED" ||
          (b.status === "COMPLETED" && b.paymentStatus !== "PAID"),
      )
      .reduce((sum, b) => sum + Number(b.artistEarning || 0), 0);

    // 4. Time-based Revenue (Last 6 Months)
    const revenueByMonth: Record<string, number> = {};
    const bookingsByMonth: Record<string, number> = {};

    // Initialize last 6 months
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = d.toLocaleString("default", {
        month: "short",
        year: "numeric",
      });
      revenueByMonth[key] = 0;
      bookingsByMonth[key] = 0;
    }

    completedBookings.forEach((b) => {
      const d = new Date(b.createdAt);
      const key = d.toLocaleString("default", {
        month: "short",
        year: "numeric",
      });
      if (revenueByMonth[key] !== undefined) {
        revenueByMonth[key] += Number(b.artistEarning || 0);
        bookingsByMonth[key] += 1;
      }
    });

    // 5. Service Breakdown
    const serviceStats: Record<string, number> = {};
    completedBookings.forEach((b) => {
      const type = b.serviceType || "Unknown";
      serviceStats[type] = (serviceStats[type] || 0) + 1;
    });

    // 6. Retention & Customer Metrics
    const customerCounts: Record<string, number> = {};
    bookings.forEach((b) => {
      customerCounts[b.customerId] = (customerCounts[b.customerId] || 0) + 1;
    });

    const uniqueCustomers = Object.keys(customerCounts).length;
    const repeatCustomers = Object.values(customerCounts).filter(
      (count) => count > 1,
    ).length;
    const retentionRate =
      uniqueCustomers > 0 ? (repeatCustomers / uniqueCustomers) * 100 : 0;

    // 7. Reliability (Cancellations)
    // Assuming status 'CANCELLED' implies cancellation.
    // Ideally we need to know WHO cancelled (customer or artist).
    // For now, let's just count total cancellations.
    const cancelledCount = bookings.filter(
      (b) => b.status === "CANCELLED",
    ).length;
    const reliabilityScore =
      bookings.length > 0
        ? 100 - (cancelledCount / bookings.length) * 100
        : 100;

    // 8. Payouts (Using new Payout model - wrapped in try/catch in case schema isn't applied yet)
    let totalPaidOut = 0;
    let payoutHistory: any[] = [];
    try {
      // @ts-ignore - Payout model might not be in generated client yet
      const payouts = await prisma.payout.findMany({
        where: { artistId: artistId },
        orderBy: { createdAt: "desc" },
      });
      // @ts-ignore
      totalPaidOut = payouts
        .filter((p: any) => p.status === "COMPLETED")
        .reduce((sum: any, p: any) => sum + Number(p.amount), 0);
      payoutHistory = payouts;
    } catch (e) {
      console.warn("Payout table not accessible yet");
    }

    const walletBalance = totalRevenue - totalPaidOut;

    return NextResponse.json({
      artist,
      stats: {
        totalRevenue,
        totalCommission,
        walletBalance,
        totalBookings: bookings.length,
        completedBookings: completedBookings.length,
        uniqueCustomers,
        retentionRate,
        reliabilityScore,
        avgBookingValue:
          completedBookings.length > 0
            ? totalRevenue / completedBookings.length
            : 0,
      },
      charts: {
        revenue: Object.keys(revenueByMonth).map((key) => ({
          name: key,
          value: revenueByMonth[key],
        })),
        bookings: Object.keys(bookingsByMonth).map((key) => ({
          name: key,
          value: bookingsByMonth[key],
        })),
        services: Object.keys(serviceStats).map((key) => ({
          name: key,
          value: serviceStats[key],
        })),
      },
      payouts: payoutHistory,
      bankDetails: null,
      recentBookings: bookings.slice(0, 10), // First 10 recent
    });

    // Try to fetch bank details if available
    try {
      // @ts-ignore
      const bankDetails = await prisma.artistBankDetails.findUnique({
        where: { artistId: artistId },
      });
      // Mutate the final response object before returning?
      // Better to include it in the initial return or reconstruct.
      // Let's rewrite the return statement below.
    } catch (e) {}

    // RETHINKING: It's cleaner to fetch it parallel to other queries or just wrap in try-catch block properly inside the main logic.

    // Let's add it to step 8 or 9 essentially.
    let bankDetails = null;
    try {
      // @ts-ignore
      bankDetails = await prisma.artistBankDetails.findUnique({
        where: { artistId: artistId },
      });
    } catch (e) {}

    return NextResponse.json({
      artist,
      stats: {
        totalRevenue,
        totalCommission,
        walletBalance,
        totalBookings: bookings.length,
        completedBookings: completedBookings.length,
        uniqueCustomers,
        retentionRate,
        reliabilityScore,
        avgBookingValue:
          completedBookings.length > 0
            ? totalRevenue / completedBookings.length
            : 0,
      },
      charts: {
        revenue: Object.keys(revenueByMonth).map((key) => ({
          name: key,
          value: revenueByMonth[key],
        })),
        bookings: Object.keys(bookingsByMonth).map((key) => ({
          name: key,
          value: bookingsByMonth[key],
        })),
        services: Object.keys(serviceStats).map((key) => ({
          name: key,
          value: serviceStats[key],
        })),
      },
      payouts: payoutHistory,
      bankDetails,
      recentBookings: bookings.slice(0, 10),
    });
  } catch (error) {
    console.error("Analytics Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 },
    );
  }
}
