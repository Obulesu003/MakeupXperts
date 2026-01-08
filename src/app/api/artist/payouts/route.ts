import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { 
  verifyArtistAccess, 
  auditArtistAction, 
  artistValidationErrorResponse,
  artistPaginationMeta,
  getClientIp
} from "@/lib/artist-utils";
import { requestPayoutSchema, paginationQuerySchema } from "@/lib/validations/artist";
import { ZodError } from "zod";

// GET - Get artist's payout history and available balance
export async function GET(req: NextRequest) {
  try {
    // Unified auth + rate limiting
    const auth = await verifyArtistAccess(req, "artist-read");
    if (!auth.success) return auth.response;

    // Parse pagination from query
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20")));
    const skip = (page - 1) * limit;

    const artist = await prisma.artist.findUnique({
      where: { userId: auth.userId },
      include: { bankDetails: true },
    });

    if (!artist) {
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });
    }

    // Get total count for pagination
    const totalPayouts = await prisma.payout.count({
      where: { artistId: artist.id },
    });

    // Get paginated payouts
    const payouts = await prisma.payout.findMany({
      where: { artistId: artist.id },
      orderBy: { requestedAt: "desc" },
      skip,
      take: limit,
    });

    // Escrow Period: 24 hours
    const ESCROW_HOURS = 24;
    const escrowThreshold = new Date(Date.now() - ESCROW_HOURS * 60 * 60 * 1000);

    // Calculate total earnings from completed bookings (Eligible for Payout)
    const completedBookings = await prisma.booking.aggregate({
      where: {
        artistId: artist.id,
        status: "COMPLETED",
        paymentStatus: "PAID",
        updatedAt: { lte: escrowThreshold },
      },
      _sum: { artistEarning: true },
    });

    const totalEarnings = Number(completedBookings._sum.artistEarning || 0);

    // Calculate total paid out
    const completedPayouts = await prisma.payout.aggregate({
      where: {
        artistId: artist.id,
        status: "COMPLETED",
      },
      _sum: { amount: true },
    });

    const totalPaidOut = Number(completedPayouts._sum.amount || 0);

    // Calculate pending payouts
    const pendingPayouts = await prisma.payout.aggregate({
      where: {
        artistId: artist.id,
        status: { in: ["PENDING", "PROCESSING"] },
      },
      _sum: { amount: true },
    });

    const pendingAmount = Number(pendingPayouts._sum.amount || 0);

    return NextResponse.json({
      summary: {
        totalEarnings,
        totalPaidOut,
        pendingAmount,
        availableBalance: artist.walletBalance,
      },
      payouts,
      pagination: artistPaginationMeta(page, limit, totalPayouts),
      hasBankDetails: !!artist.bankDetails,
      isBankVerified: artist.bankDetails?.isVerified || false,
    });
  } catch (error) {
    console.error("Error fetching artist payouts:", error);
    return NextResponse.json(
      { error: "Failed to fetch payouts" },
      { status: 500 },
    );
  }
}

// POST - Request a new payout
export async function POST(req: NextRequest) {
  try {
    // Unified auth + rate limiting (payout-specific limit)
    const auth = await verifyArtistAccess(req, "artist-payout");
    if (!auth.success) return auth.response;

    const body = await req.json();

    // Validate with Zod schema
    let validatedData;
    try {
      validatedData = requestPayoutSchema.parse(body);
    } catch (error) {
      if (error instanceof ZodError) {
        return artistValidationErrorResponse(error);
      }
      throw error;
    }

    const { amount, notes } = validatedData;

    const artist = await prisma.artist.findUnique({
      where: { userId: auth.userId },
      include: { bankDetails: true },
    });

    if (!artist) {
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });
    }

    // Security: Check if bank details exist
    if (!artist.bankDetails) {
      return NextResponse.json(
        { error: "Please add your bank details before requesting a payout" },
        { status: 400 },
      );
    }

    // Security: Check if bank is verified (optional but recommended)
    // if (!artist.bankDetails.isVerified) {
    //   return NextResponse.json(
    //     { error: "Please verify your bank details before requesting a payout" },
    //     { status: 400 },
    //   );
    // }

    // Check balance atomically
    if (amount > Number(artist.walletBalance)) {
      return NextResponse.json(
        { error: `Insufficient balance. Available: ₹${Number(artist.walletBalance).toFixed(2)}` },
        { status: 400 },
      );
    }

    // Check for pending payouts to prevent flooding
    const pendingCount = await prisma.payout.count({
      where: {
        artistId: artist.id,
        status: { in: ["PENDING", "PROCESSING"] },
      },
    });

    if (pendingCount >= 3) {
      return NextResponse.json(
        { error: "You have too many pending payout requests. Please wait for them to be processed." },
        { status: 429 },
      );
    }

    // Create payout request & Atomic Decrement
    const payout = await prisma.$transaction(async (tx) => {
      // Double check balance inside transaction (race condition protection)
      const currentArtist = await tx.artist.findUnique({
        where: { id: artist.id },
      });

      if (!currentArtist || Number(currentArtist.walletBalance) < amount) {
        throw new Error("Insufficient balance");
      }

      // 1. Deduct from wallet
      await tx.artist.update({
        where: { id: artist.id },
        data: { walletBalance: { decrement: amount } },
      });

      // 2. Create Payout Record
      return await tx.payout.create({
        data: {
          artistId: artist.id,
          amount,
          status: "PENDING",
          notes: notes || null,
        },
      });
    });

    // Audit log
    auditArtistAction({
      action: "payout_requested",
      artistId: auth.artistId,
      targetId: payout.id,
      targetType: "payout",
      details: { 
        amount, 
        previousBalance: Number(artist.walletBalance),
        newBalance: Number(artist.walletBalance) - amount,
      },
      ip: getClientIp(req),
    });

    return NextResponse.json({
      success: true,
      message: "Payout request submitted successfully. Processing time: 2-3 business days.",
      payout: {
        id: payout.id,
        amount: payout.amount,
        status: payout.status,
        requestedAt: payout.requestedAt,
      },
      newBalance: Number(artist.walletBalance) - amount,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Insufficient balance") {
      return NextResponse.json(
        { error: "Insufficient balance. Please try a smaller amount." },
        { status: 400 }
      );
    }
    console.error("Error creating payout request:", error);
    return NextResponse.json(
      { error: "Failed to create payout request" },
      { status: 500 },
    );
  }
}
