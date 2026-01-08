import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { 
  verifyArtistAccess, 
  artistPaginationMeta 
} from "@/lib/artist-utils";
import { assessCustomerRisk } from "@/lib/artistProtection";
import { bookingsQuerySchema } from "@/lib/validations/artist";

// GET /api/artist/bookings
export async function GET(request: NextRequest) {
  try {
    // Unified auth + rate limiting
    const auth = await verifyArtistAccess(request, "artist-read");
    if (!auth.success) return auth.response;

    const searchParams = request.nextUrl.searchParams;
    
    // Parse and validate query params
    const status = searchParams.get("status") || "all";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20")));
    const skip = (page - 1) * limit;

    // Build query
    const whereClause: any = { artistId: auth.artistId };

    if (status === "pending") {
      whereClause.status = { in: ["PENDING", "CONFIRMED"] };
    } else if (status === "completed") {
      whereClause.status = "COMPLETED";
    } else if (status === "cancelled") {
      whereClause.status = { in: ["CANCELLED", "NO_SHOW"] };
    }

    // Get total count for pagination
    const totalBookings = await prisma.booking.count({ where: whereClause });

    // Fetch bookings with customer info (paginated)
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
      skip,
      take: limit,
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
      pagination: artistPaginationMeta(page, limit, totalBookings),
    });
  } catch (error) {
    console.error("Error fetching artist bookings:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
