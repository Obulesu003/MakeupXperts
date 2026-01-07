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

  const customerId = params.id;
  if (!customerId) {
    return NextResponse.json(
      { error: "Customer ID required" },
      { status: 400 },
    );
  }

  try {
    // 1. Fetch Basic Info & aggregated stats
    const customer = await prisma.user.findUnique({
      where: { id: customerId },
      include: {
        customerAnalytics: true,
        // @ts-ignore - adminNotes newly added
        _count: { select: { bookings: true, reviews: true } },
      },
    });

    if (!customer) {
      return NextResponse.json(
        { error: "Customer not found" },
        { status: 404 },
      );
    }

    // 2. Fetch Bookings History
    const bookings = await prisma.booking.findMany({
      where: { customerId: customerId },
      include: {
        artist: { select: { fullName: true, id: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    // 3. Calculate Advanced Metrics
    const completedBookings = bookings.filter((b) => b.status === "COMPLETED");
    const cancelledBookings = bookings.filter((b) => b.status === "CANCELLED");

    // Total Spent (Real LTV)
    const totalSpent = completedBookings.reduce((sum, b) => sum + Number(b.amount), 0);

    // Favorite Services
    const serviceCounts: Record<string, number> = {};
    bookings.forEach((b) => {
      const type = b.serviceType || "Unknown";
      serviceCounts[type] = (serviceCounts[type] || 0) + 1;
    });

    // Churn Risk: No booking in last 90 days
    const lastBookingDate =
      bookings.length > 0 ? new Date(bookings[0].createdAt) : null;
    const daysSinceLastBooking = lastBookingDate
      ? Math.floor(
          (new Date().getTime() - lastBookingDate.getTime()) /
            (1000 * 60 * 60 * 24),
        )
      : 0;
    const isChurnRisk = daysSinceLastBooking > 90;

    // Reliability Score (Cancellation Rate)
    const cancellationRate =
      bookings.length > 0
        ? (cancelledBookings.length / bookings.length) * 100
        : 0;

    return NextResponse.json({
      customer: {
        ...customer,
        adminNotes: (customer as any).adminNotes, // Return explicit adminNotes
      },
      stats: {
        totalSpent,
        totalBookings: bookings.length,
        pendingBookings: bookings.filter(
          (b) => b.status === "PENDING" || b.status === "CONFIRMED",
        ).length,
        daysSinceLastBooking,
        isChurnRisk,
        cancellationRate,
        loyaltyPoints: customer.loyaltyPointsBalance,
      },
      charts: {
        services: Object.keys(serviceCounts).map((key) => ({
          name: key,
          value: serviceCounts[key],
        })),
      },
      bookings: bookings.slice(0, 20), // Recent 20
    });
  } catch (error) {
    console.error("Customer Analytics Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch customer data" },
      { status: 500 },
    );
  }
}
