import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { randomBytes } from "crypto";
import { 
  verifyArtistAccess, 
  auditArtistAction, 
  getClientIp 
} from "@/lib/artist-utils";

// POST - Artist requests emergency withdrawal
export async function POST(request: NextRequest) {
  // Unified Auth + Payout Rate Limiting (strict)
  const auth = await verifyArtistAccess(request, "artist-payout");
  if (!auth.success) return auth.response;

  try {
    const body = await request.json();
    const { amount, reason } = body;

    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: "Valid amount is required" },
        { status: 400 }
      );
    }

    if (!reason || reason.trim().length < 10) {
      return NextResponse.json(
        { error: "Please provide a reason for emergency withdrawal (min 10 characters)" },
        { status: 400 }
      );
    }

    // Get artist profile
    const artist = await prisma.artist.findUnique({
      where: { id: auth.artistId },
      include: { bankDetails: true },
    });

    if (!artist) {
      return NextResponse.json(
        { error: "Artist profile not found" },
        { status: 404 }
      );
    }

    // Check wallet balance
    if (Number(artist.walletBalance) < amount) {
      return NextResponse.json(
        { error: `Insufficient balance. Available: ₹${Number(artist.walletBalance).toFixed(2)}` },
        { status: 400 }
      );
    }

    // Check if bank details are verified
    if (!artist.bankDetails || !artist.bankDetails.isVerified) {
      return NextResponse.json(
        { error: "Please add and verify your bank details first" },
        { status: 400 }
      );
    }

    // Check for pending emergency requests
    const pendingEmergency = await prisma.payout.findFirst({
      where: {
        artistId: artist.id,
        isEmergency: true,
        status: "PENDING",
      },
    });

    if (pendingEmergency) {
      return NextResponse.json(
        { error: "You already have a pending emergency withdrawal request" },
        { status: 400 }
      );
    }

    // Generate approval token for email-based approval
    const approvalToken = randomBytes(32).toString("hex");

    // Create emergency payout request AND Deduct Wallet in Transaction
    const payout = await prisma.$transaction(async (tx) => {
       // double check balance inside tx
       const currentArtist = await tx.artist.findUnique({ where: { id: artist.id } });
       if (!currentArtist || Number(currentArtist.walletBalance) < amount) {
          throw new Error("Insufficient balance");
       }

       // 1. Deduct from wallet
       await tx.artist.update({
         where: { id: artist.id },
         data: { walletBalance: { decrement: amount } },
       });

       // 2. Create Payout
       return await tx.payout.create({
        data: {
          artistId: artist.id,
          amount,
          status: "PENDING",
          payoutType: "EMERGENCY",
          isEmergency: true,
          urgencyReason: reason.trim(),
          approvalToken,
          requestedAt: new Date(),
        },
      });
    });

    // Audit Log
    auditArtistAction({
      action: "payout_requested",
      artistId: auth.artistId,
      targetId: payout.id,
      targetType: "payout",
      details: { amount, type: "EMERGENCY", reason },
      ip: getClientIp(request),
    });

    // Get admin emails for notification
    const admins = await prisma.user.findMany({
      where: { role: "ADMIN" },
      select: { email: true, name: true },
    });

    // Send email notification to admins with bank details
    const baseUrl = process.env.NEXTAUTH_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
    const approveLink = `${baseUrl}/api/admin/payouts/approve?token=${approvalToken}&action=approve`;
    const rejectLink = `${baseUrl}/api/admin/payouts/approve?token=${approvalToken}&action=reject`;
    
    // Import sendEmergencyPayoutEmail dynamically to avoid circular deps
    const { sendEmergencyPayoutEmail } = await import("@/lib/emailNotifications");
    
    await sendEmergencyPayoutEmail(
      admins.map(a => a.email),
      artist.fullName,
      artist.phone,
      amount,
      reason.trim(),
      {
        accountHolderName: artist.bankDetails!.accountHolderName,
        accountNumber: artist.bankDetails!.accountNumber,
        bankName: artist.bankDetails!.bankName,
        ifscCode: artist.bankDetails!.ifscCode,
        upiId: artist.bankDetails!.upiId,
      },
      approveLink,
      rejectLink
    );

    return NextResponse.json({
      success: true,
      message: "Emergency withdrawal request submitted. Admin will review within 10 minutes.",
      payout: {
        id: payout.id,
        amount: payout.amount,
        status: payout.status,
        requestedAt: payout.requestedAt,
      },
    });
  } catch (error: any) {
    // Handle specific transaction errors
    if (error.message === "Insufficient balance") {
      return NextResponse.json(
        { error: "Insufficient balance during transaction" },
        { status: 400 }
      );
    }
    console.error("Error creating emergency payout:", error);
    return NextResponse.json(
      { error: "Failed to create withdrawal request" },
      { status: 500 }
    );
  }
}

// GET - Get artist's payout history
export async function GET(request: NextRequest) {
  const auth = await verifyArtistAccess(request, "artist-read");
  if (!auth.success) return auth.response;

  try {
    const artist = await prisma.artist.findUnique({
      where: { id: auth.artistId },
    });

    if (!artist) {
      return NextResponse.json(
        { error: "Artist profile not found" },
        { status: 404 }
      );
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type"); // WEEKLY, EMERGENCY, or null for all

    const where: any = { artistId: artist.id };
    if (type) where.payoutType = type;

    const payouts = await prisma.payout.findMany({
      where,
      orderBy: { requestedAt: "desc" },
      take: 50,
    });

    // Get pending emergency count
    const pendingEmergency = await prisma.payout.count({
      where: {
        artistId: artist.id,
        isEmergency: true,
        status: "PENDING",
      },
    });

    return NextResponse.json({
      success: true,
      payouts,
      walletBalance: artist.walletBalance,
      hasPendingEmergency: pendingEmergency > 0,
    });
  } catch (error) {
    console.error("Error fetching payouts:", error);
    return NextResponse.json(
      { error: "Failed to fetch payouts" },
      { status: 500 }
    );
  }
}
