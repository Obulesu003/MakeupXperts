import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { submitArtistComplaint } from "@/lib/artistProtection";
import { 
  verifyArtistAccess, 
  auditArtistAction, 
  getClientIp 
} from "@/lib/artist-utils";

// POST /api/artist/complaints
export async function POST(request: NextRequest) {
  const auth = await verifyArtistAccess(request, "artist-write");
  if (!auth.success) return auth.response;

  try {
    const body = await request.json();
    const { customerId, bookingId, complaintType, description, severity } =
      body;

    if (!customerId || !complaintType || !description) {
      return NextResponse.json(
        { error: "Customer ID, complaint type, and description are required" },
        { status: 400 },
      );
    }

    // SECURITY: Verify the artist has a booking with this customer
    const hasBookingWithCustomer = await prisma.booking.findFirst({
      where: {
        artistId: auth.artistId,
        customerId: customerId,
      },
    });

    if (!hasBookingWithCustomer) {
      return NextResponse.json(
        { error: "Forbidden: Can only file complaints about customers you have booked with" },
        { status: 403 },
      );
    }

    const validTypes = [
      "NO_SHOW",
      "LATE_CANCELLATION",
      "RUDE_BEHAVIOR",
      "HARASSMENT",
      "PAYMENT_ISSUE",
      "UNREASONABLE_DEMANDS",
      "PHYSICAL_AGGRESSION",
      "VERBAL_ABUSE",
      "OTHER",
    ];

    if (!validTypes.includes(complaintType)) {
      return NextResponse.json(
        { error: "Invalid complaint type" },
        { status: 400 },
      );
    }

    const result = await submitArtistComplaint({
      artistId: auth.artistId,
      customerId,
      bookingId,
      complaintType,
      description,
      severity: severity || "MEDIUM",
    });

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 400 });
    }

    // Audit Log
    auditArtistAction({
      action: "complaint_filed",
      artistId: auth.artistId,
      targetId: result.alertId || customerId,
      targetType: "reputation_alert",
      details: { type: complaintType, severity },
      ip: getClientIp(request),
    });

    return NextResponse.json({
      success: true,
      alertId: result.alertId,
      message: result.message,
    });
  } catch (error) {
    console.error("Error submitting complaint:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// GET /api/artist/complaints
// SECURITY FIX: Only show complaints about customers this artist has booked with
export async function GET(request: NextRequest) {
  const auth = await verifyArtistAccess(request, "artist-read");
  if (!auth.success) return auth.response;

  try {
    // SECURITY FIX: Get only customer IDs that this artist has worked with
    const artistBookings = await prisma.booking.findMany({
      where: { artistId: auth.artistId },
      select: { customerId: true },
      distinct: ["customerId"],
    });

    const customerIds = artistBookings.map((b) => b.customerId);

    if (customerIds.length === 0) {
      // No customers = no complaints to see
      return NextResponse.json({
        success: true,
        complaints: [],
      });
    }

    // Only show complaints for customers this artist has interacted with
    const complaints = await prisma.reputationAlert.findMany({
      where: {
        alertType: { startsWith: "ARTIST_COMPLAINT_" },
        userId: { in: customerIds }, // Only customers this artist has booked
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            // SECURITY: Don't expose email
            customerStatus: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({
      success: true,
      complaints,
    });
  } catch (error) {
    console.error("Error fetching complaints:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
