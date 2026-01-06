import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { assessCustomerRisk } from "@/lib/artistProtection";

// GET /api/artist/bookings
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify user is an artist
    const artist = await prisma.artist.findFirst({
      where: { userId: session.user.id },
    });

    if (!artist) {
      return NextResponse.json(
        { error: "Forbidden - Artist access required" },
        { status: 403 },
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status");

    // Build query
    const whereClause: any = { artistId: artist.id };

    if (status === "pending") {
      whereClause.status = { in: ["PENDING", "CONFIRMED"] };
    } else if (status === "completed") {
      whereClause.status = "COMPLETED";
    } else if (status === "cancelled") {
      whereClause.status = { in: ["CANCELLED", "NO_SHOW"] };
    }

    // Fetch bookings with customer info
    const bookings = await prisma.booking.findMany({
      where: whereClause,
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
            customerTier: true,
            customerStatus: true,
            reputationScore: true,
          },
        },
      },
      orderBy: { eventDate: "asc" },
      take: 50,
    });

    // Format response with risk assessment
    const formattedBookings = await Promise.all(
      bookings.map(async (booking) => {
        const riskProfile = await assessCustomerRisk(booking.customerId);
        return {
          id: booking.id,
          date: booking.eventDate.toISOString(),
          time: booking.eventDate.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          status: booking.status,
          service: booking.serviceType,
          amount: booking.amount,
          customer: {
            id: booking.customer.id,
            name: booking.customer.name || "Anonymous",
            email: booking.customer.email,
            tier: booking.customer.customerTier,
            status: booking.customer.customerStatus,
            reputationScore: booking.customer.reputationScore,
          },
          riskLevel: riskProfile.riskLevel,
        };
      }),
    );

    return NextResponse.json({
      success: true,
      bookings: formattedBookings,
    });
  } catch (error) {
    console.error("Error fetching artist bookings:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
