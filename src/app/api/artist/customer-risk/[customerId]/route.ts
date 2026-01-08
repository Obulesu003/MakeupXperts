import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  assessCustomerRisk,
  getCustomerHistoryForArtist,
} from "@/lib/artistProtection";
import { verifyArtistAccess } from "@/lib/artist-utils";

// GET /api/artist/customer-risk/[customerId]
export async function GET(
  request: NextRequest,
  props: { params: Promise<{ customerId: string }> },
) {
  const params = await props.params;
  
  // Unified Auth (Use 'read' scope)
  const auth = await verifyArtistAccess(request, "artist-read");
  if (!auth.success) return auth.response;

  try {
    const { customerId } = params;

    // Get customer risk profile
    const riskProfile = await assessCustomerRisk(customerId);

    // Get customer history for this artist
    const customerHistory = await getCustomerHistoryForArtist(
      customerId,
      auth.artistId,
    );

    // SECURITY: If artist has never booked this customer, and customer logic returns null,
    // we should evaluate if we return 404.
    // getCustomerHistoryForArtist checks bookings.
    
    if (!customerHistory) {
      return NextResponse.json(
        { error: "Customer not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      riskProfile,
      customerHistory,
    });
  } catch (error) {
    console.error("Error fetching customer risk:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
