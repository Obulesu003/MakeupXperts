import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import {
  assessCustomerRisk,
  getCustomerHistoryForArtist,
} from "@/lib/artistProtection";

// GET /api/artist/customer-risk/[customerId]
export async function GET(
  request: NextRequest,
  props: { params: Promise<{ customerId: string }> },
) {
  const params = await props.params;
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

    const { customerId } = params;

    // Get customer risk profile
    const riskProfile = await assessCustomerRisk(customerId);

    // Get customer history for this artist
    const customerHistory = await getCustomerHistoryForArtist(
      customerId,
      artist.id,
    );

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
