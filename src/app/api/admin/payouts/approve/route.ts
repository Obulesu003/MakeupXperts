import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { logger } from "@/lib/logger";

// GET - Token-based approval from email link (shows bank details page)
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");
  const action = searchParams.get("action"); // approve or reject

  if (!token) {
    return NextResponse.json({ error: "Approval token required" }, { status: 400 });
  }

  try {
    // Find payout by approval token
    const payout = await prisma.payout.findUnique({
      where: { approvalToken: token },
      include: {
        artist: {
          include: { bankDetails: true },
        },
      },
    });

    if (!payout) {
      return NextResponse.json({ error: "Invalid or expired approval token" }, { status: 404 });
    }

    // Security: Check if token is expired (24 hours from request)
    const requestedAt = new Date(payout.requestedAt);
    const now = new Date();
    const hoursSinceRequest = (now.getTime() - requestedAt.getTime()) / (1000 * 60 * 60);
    
    if (hoursSinceRequest > 24) {
      logger.warn(`[SECURITY] Expired approval token used for payout ${payout.id}`, { event: "expired_token_use", payoutId: payout.id });
      return NextResponse.json(
        { error: "This approval link has expired. Please use the admin portal instead." },
        { status: 400 }
      );
    }

    if (payout.status !== "PENDING") {
      return NextResponse.json(
        { error: `This request has already been ${payout.status.toLowerCase()}` },
        { status: 400 }
      );
    }

    // If no action specified, return the payout details with bank info for manual transfer
    if (!action) {
      const bankDetails = payout.artist.bankDetails;
      return NextResponse.json({
        success: true,
        payout: {
          id: payout.id,
          amount: payout.amount,
          artistName: payout.artist.fullName,
          phone: payout.artist.phone,
          urgencyReason: payout.urgencyReason,
          requestedAt: payout.requestedAt,
        },
        bankDetails: bankDetails ? {
          accountHolderName: bankDetails.accountHolderName,
          accountNumber: bankDetails.accountNumber,
          bankName: bankDetails.bankName,
          ifscCode: bankDetails.ifscCode,
          upiId: bankDetails.upiId,
        } : null,
      baseUrl: process.env.NEXTAUTH_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000"),
    };
    
    // Send notification
    await sendAdminAlertEmail(
        "makeupxpert.in@gmail.com",
        "Emergency Payout Request",
        "High",
        `
        Payout ID: ${payout.id}
        Artist: ${payout.artist.fullName} (${payout.artist.user.email})
        Amount: ₹${payout.amount}
        Reason: ${reason}
        
        Approve: ${emailContext.baseUrl}/api/admin/payouts/approve?token=${token}&action=approve
        Reject: ${emailContext.baseUrl}/api/admin/payouts/approve?token=${token}&action=reject
        `
    );
      });
    }

    if (!["approve", "reject"].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    // Audit log
    logger.info(`Payout ${action}d via email link`, {
      event: `payout_${action}`,
      payoutId: payout.id,
      amount: payout.amount,
      artistId: payout.artist.id,
      actor: "email_link"
    });

    if (action === "approve") {
      // Process manual payout - mark as completed (Funds already deducted at request time)
      const updatedPayout = await prisma.payout.update({
        where: { id: payout.id },
        data: {
          status: "COMPLETED",
          processedAt: new Date(),
          approvedAt: new Date(),
          notes: "Approved via email link - Manual transfer completed",
          approvalToken: null, // Invalidate token after use
        },
      });

      return NextResponse.json({
        success: true,
        message: `Payout of ₹${payout.amount} to ${payout.artist.fullName} marked as completed. Wallet deducted.`,
      });
    } else {
      // Reject the payout
      // Reject the payout AND REFUND the held amount to wallet
      await prisma.$transaction([
        prisma.payout.update({
          where: { id: payout.id },
          data: {
            status: "REJECTED",
            processedAt: new Date(),
            notes: "Rejected via email approval link",
            approvalToken: null, // Invalidate token
          },
        }),
        prisma.artist.update({
          where: { id: payout.artistId },
          data: {
            walletBalance: { increment: Number(payout.amount) },
          },
        }),
      ]);

      return NextResponse.json({
        success: true,
        message: `Payout request from ${payout.artist.fullName} has been rejected.`,
      });
    }
  } catch (error) {
    console.error("Error processing approval:", error);
    return NextResponse.json({ error: "Failed to process approval" }, { status: 500 });
  }
}

// POST - Admin approves/rejects via portal
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { payoutId, action, notes, transactionId } = body;

    if (!payoutId) {
      return NextResponse.json({ error: "Payout ID required" }, { status: 400 });
    }

    if (!action || !["approve", "reject"].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const payout = await prisma.payout.findUnique({
      where: { id: payoutId },
      include: {
        artist: {
          include: { bankDetails: true },
        },
      },
    });

    if (!payout) {
      return NextResponse.json({ error: "Payout not found" }, { status: 404 });
    }

    if (payout.status !== "PENDING") {
      return NextResponse.json(
        { error: `This request has already been ${payout.status.toLowerCase()}` },
        { status: 400 }
      );
    }

    // Audit log
    logger.info(`Payout ${action}d by admin`, {
      event: `payout_${action}`,
      payoutId: payout.id,
      amount: payout.amount,
      artistId: payout.artist.id,
      adminId: session.user.id,
      actor: "admin_portal"
    });

    if (action === "approve") {
      // Process manual payout - mark as completed (Funds already deducted at request time)
      const updatedPayout = await prisma.payout.update({
        where: { id: payout.id },
        data: {
          status: "COMPLETED",
          processedAt: new Date(),
          approvedBy: session.user.id,
          approvedAt: new Date(),
          transactionId: transactionId || null,
          notes: notes || "Approved by admin - Manual transfer completed",
          approvalToken: null, // Invalidate token
        },
      });

      return NextResponse.json({
        success: true,
        message: `Payout of ₹${payout.amount} approved and wallet deducted`,
        payout: updatedPayout,
      });
    } else {
      // Reject
      // Reject AND REFUND wallet
      const [updatedPayout] = await prisma.$transaction([
        prisma.payout.update({
          where: { id: payoutId },
          data: {
            status: "REJECTED",
            processedAt: new Date(),
            approvedBy: session.user.id,
            approvedAt: new Date(),
            notes: notes || "Rejected by admin",
            approvalToken: null,
          },
        }),
        prisma.artist.update({
          where: { id: payout.artistId },
          data: {
            walletBalance: { increment: Number(payout.amount) },
          },
        }),
      ]);

      return NextResponse.json({
        success: true,
        message: "Payout request rejected",
        payout: updatedPayout,
      });
    }
  } catch (error) {
    console.error("Error processing approval:", error);
    return NextResponse.json({ error: "Failed to process" }, { status: 500 });
  }
}
