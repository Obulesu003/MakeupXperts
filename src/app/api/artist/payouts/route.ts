import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

// GET - Get artist's payout history and available balance
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ARTIST") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const artist = await prisma.artist.findUnique({
      where: { userId: session.user.id },
      include: { bankDetails: true },
    });

    if (!artist) {
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });
    }

    // Get all payouts for this artist
    const payouts = await prisma.payout.findMany({
      where: { artistId: artist.id },
      orderBy: { requestedAt: "desc" },
    });

    // Escrow Period: 24 hours
    const ESCROW_HOURS = 24;
    const escrowThreshold = new Date(
      Date.now() - ESCROW_HOURS * 60 * 60 * 1000,
    );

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

    // Also fetch ALL completed earnings (including in escrow) for display if needed
    // But for balance calculation, use the escrow filtered one.

    // Total Earnings (All time, including escrow) - Optional for UI "Total Lifetime Earnings"
    // For "Available Balance", we strictly use escrow logic.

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

    // Calculate pending payouts (requested but not yet completed)
    const pendingPayouts = await prisma.payout.aggregate({
      where: {
        artistId: artist.id,
        status: { in: ["PENDING", "PROCESSING"] },
      },
      _sum: { amount: true },
    });

    const pendingAmount = Number(pendingPayouts._sum.amount || 0);

    // Available balance = Total Earnings (Escrow Cleared) - Paid Out - Pending Requests
    const availableBalance = totalEarnings - totalPaidOut - pendingAmount;

    return NextResponse.json({
      summary: {
        totalEarnings,
        totalPaidOut,
        pendingAmount,
        availableBalance: artist.walletBalance,
      },
      payouts,
      hasBankDetails: !!artist.bankDetails,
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
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ARTIST") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { amount } = await request.json();

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    const artist = await prisma.artist.findUnique({
      where: { userId: session.user.id },
      include: { bankDetails: true },
    });

    if (!artist) {
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });
    }

    // Check if bank details exist
    if (!artist.bankDetails) {
      return NextResponse.json(
        {
          error: "Please add your bank details before requesting a payout",
        },
        { status: 400 },
      );
    }

    // Use Atomic Wallet Balance
    if (amount > artist.walletBalance) {
      return NextResponse.json(
        {
          error: `Insufficient balance. Available: ₹${artist.walletBalance.toFixed(2)}`,
        },
        { status: 400 },
      );
    }

    // Minimum payout check
    const MIN_PAYOUT = 500;
    if (amount < MIN_PAYOUT) {
      return NextResponse.json(
        {
          error: `Minimum payout amount is ₹${MIN_PAYOUT}`,
        },
        { status: 400 },
      );
    }

    // Create payout request & Atomic Decrement
    const payout = await prisma.$transaction(async (tx) => {
      // Double check balance inside transaction (optional but safer)
      const currentArtist = await tx.artist.findUnique({
        where: { id: artist.id },
      });
      if (!currentArtist || currentArtist.walletBalance < amount) {
        throw new Error("Insufficient balance (Race condition detected)");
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
        },
      });
    });

    // TODO: Notify admin about new payout request

    return NextResponse.json({
      success: true,
      message: "Payout request submitted successfully",
      payout,
    });
  } catch (error) {
    console.error("Error creating payout request:", error);
    return NextResponse.json(
      { error: "Failed to create payout request" },
      { status: 500 },
    );
  }
}
