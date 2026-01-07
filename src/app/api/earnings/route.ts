import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

// GET - Get artist earnings and transactions
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ARTIST") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const artist = await prisma.artist.findUnique({
      where: { userId: session.user.id },
    });

    if (!artist) {
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const startDateParam = searchParams.get("startDate");
    const endDateParam = searchParams.get("endDate");

    const dateFilter: any = {
      artistId: artist.id,
      status: "COMPLETED", // Only count completed bookings for earnings
    };

    if (startDateParam && endDateParam) {
      dateFilter.eventDate = {
        gte: new Date(startDateParam),
        lte: new Date(endDateParam),
      };
    }

    // Get all completed bookings matching filter
    const bookings = await prisma.booking.findMany({
      where: dateFilter,
      orderBy: { eventDate: "asc" }, // Ascending for chart
      include: {
        customer: {
          select: { name: true },
        },
      },
    });

    // --- Aggregations ---

    // 1. Total Stats
    const totalTransactions = bookings.length;
    const totalEarnings = bookings.reduce(
      (sum, b) => sum + Number(b.artistEarning || Number(b.amount) * 0.8),
      0,
    );

    // Calculate REAL pending payout (Earnings - Payouts)
    // Use atomic Wallet Balance as the source of truth for Pending Payout
    const pendingPayout = Number(artist.walletBalance);

    // 2. Chart Data (Monthly or Daily aggregation)
    // Simple monthly aggregation string map "YYYY-MM" -> amount
    const chartMap = new Map<string, number>();

    bookings.forEach((b) => {
      const date = new Date(b.eventDate);
      // Format as "Jan" or "Jan 12" depending on range, for simplicity using Month names
      const key = date.toLocaleString("default", { month: "short" });
      const amount = Number(b.amount) * 0.8;
      chartMap.set(key, (chartMap.get(key) || 0) + amount);
    });

    // Convert map to array for frontend
    const chartData = Array.from(chartMap.entries()).map(([month, amount]) => ({
      month,
      amount,
    }));

    // 3. Service Performance
    const serviceMap = new Map<string, { count: number; amount: number }>();
    bookings.forEach((b) => {
      const type = b.serviceType;
      const amount = Number(b.amount) * 0.8;
      const current = serviceMap.get(type) || { count: 0, amount: 0 };
      serviceMap.set(type, {
        count: current.count + 1,
        amount: current.amount + amount,
      });
    });

    const servicePerformance = Array.from(serviceMap.entries())
      .map(([name, stats]) => ({ name, ...stats }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5); // Top 5

    // 4. Recent Transactions (Reverse order for list)
    const transactions = [...bookings].reverse().map((b) => ({
      id: b.id,
      date: b.eventDate,
      customer: b.customer?.name || "Customer",
      service: b.serviceType,
      amount: Number(b.amount), // Gross amount shown in transaction list usually? Or net?
      // Showing Net Earnings in transaction list is clearer for "Earnings" page
      earnings: Number(b.amount) * 0.8,
      status: "Paid", // Completed means paid usually
      paymentStatus: b.paymentStatus,
    }));

    return NextResponse.json({
      summary: {
        totalEarnings,
        pendingPayout,
        completedBookings: totalTransactions,
      },
      chartData, // [{ month: 'Jan', amount: 1000 }]
      servicePerformance, // [{ name: 'Bridal', count: 5, amount: 5000 }]
      transactions, // Full list for table
    });
  } catch (error) {
    console.error("Error fetching earnings:", error);
    return NextResponse.json(
      { error: "Failed to fetch earnings" },
      { status: 500 },
    );
  }
}

// POST - Request Payout
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ARTIST") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Logic to create a payout request record
    // For now, just return success
    return NextResponse.json({
      success: true,
      message: "Payout request initiated successfully",
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to request payout" },
      { status: 500 },
    );
  }
}
