import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

// GET - List all payouts (for admin)
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const artistId = searchParams.get("artistId");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");

    const where: any = {};
    if (status === "EMERGENCY") {
      // Special filter for emergency pending requests
      where.isEmergency = true;
      where.status = "PENDING";
    } else if (status) {
      where.status = status;
    }
    if (artistId) where.artistId = artistId;

    const [payouts, total] = await Promise.all([
      prisma.payout.findMany({
        where,
        include: {
          artist: {
            select: {
              id: true,
              fullName: true,
              phone: true,
              bankDetails: true,
            },
          },
        },
        orderBy: { requestedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.payout.count({ where }),
    ]);

    // Calculate summary stats
    const stats = await prisma.payout.groupBy({
      by: ["status"],
      _sum: { amount: true },
      _count: true,
    });

    const summary = {
      pending: { count: 0, amount: 0 },
      processing: { count: 0, amount: 0 },
      completed: { count: 0, amount: 0 },
      rejected: { count: 0, amount: 0 },
    };

    stats.forEach((s) => {
      const key = s.status.toLowerCase() as keyof typeof summary;
      if (summary[key]) {
        summary[key] = { count: s._count, amount: Number(s._sum.amount || 0) };
      }
    });

    return NextResponse.json({
      payouts,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      summary,
    });
  } catch (error) {
    console.error("Error fetching payouts:", error);
    return NextResponse.json(
      { error: "Failed to fetch payouts" },
      { status: 500 },
    );
  }
}

// PATCH - Update payout status (for admin)
export async function PATCH(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { id, status, transactionId, notes } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Payout ID required" },
        { status: 400 },
      );
    }

    // Fetch current payout to check status and artist
    const currentPayout = await prisma.payout.findUnique({
      where: { id },
    });

    if (!currentPayout) {
      return NextResponse.json({ error: "Payout not found" }, { status: 404 });
    }

    if (status === "REJECTED" && ["PENDING", "PROCESSING"].includes(currentPayout.status)) {
      // Rejecting a pending/processing payout MUST refund the wallet
      const [updatedPayout] = await prisma.$transaction([
        prisma.payout.update({
          where: { id },
          data: {
            status: "REJECTED",
            processedAt: new Date(),
            approvedBy: session.user.id,
            approvedAt: new Date(),
            notes: notes || "Rejected by admin",
            approvalToken: null,
          },
          include: { artist: { select: { fullName: true, userId: true } } },
        }),
        prisma.artist.update({
          where: { id: currentPayout.artistId },
          data: { walletBalance: { increment: currentPayout.amount } },
        }),
      ]);
      
      return NextResponse.json({ success: true, payout: updatedPayout });
    } else {
      // Standard update (e.g. Pending -> Processing, or Processing -> Completed)
      // Funds are already deducted, so no wallet change needed for Completion.
      const updateData: any = {};

      if (status) {
        updateData.status = status;
        if (status === "COMPLETED" || status === "REJECTED") {
          updateData.processedAt = new Date();
        }
      }
      if (transactionId) updateData.transactionId = transactionId;
      if (notes !== undefined) updateData.notes = notes;

      const payout = await prisma.payout.update({
        where: { id },
        data: updateData,
        include: {
          artist: {
            select: { fullName: true, userId: true },
          },
        },
      });

      return NextResponse.json({ success: true, payout });
    }
  } catch (error) {
    console.error("Error updating payout:", error);
    return NextResponse.json(
      { error: "Failed to update payout" },
      { status: 500 },
    );
  }
}

// POST - Bulk update payouts (for bank statement import)
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { action, payouts } = body;

    if (action === "bulk_complete") {
      // payouts: [{ id, transactionId }]
      const results = await Promise.all(
        payouts.map(async (p: { id: string; transactionId?: string }) => {
          try {
            await prisma.payout.update({
              where: { id: p.id },
              data: {
                status: "COMPLETED",
                transactionId: p.transactionId,
                processedAt: new Date(),
              },
            });
            return { id: p.id, success: true };
          } catch {
            return { id: p.id, success: false };
          }
        }),
      );

      const successCount = results.filter((r) => r.success).length;
      return NextResponse.json({
        success: true,
        message: `${successCount} of ${payouts.length} payouts marked as completed`,
        results,
      });
    }

    if (action === "import_statement") {
      // payouts: [{ transactionId, amount, date }] - from parsed bank statement
      const matches: any[] = [];

      for (const txn of payouts) {
        // Try to match by amount (within small tolerance) and pending status
        const pendingPayouts = await prisma.payout.findMany({
          where: {
            status: "PENDING",
            amount: {
              gte: txn.amount - 0.01,
              lte: txn.amount + 0.01,
            },
          },
          include: { artist: { select: { fullName: true } } },
        });

        if (pendingPayouts.length === 1) {
          // Exact match
          matches.push({
            transactionId: txn.transactionId,
            payout: pendingPayouts[0],
            confidence: "HIGH",
          });
        } else if (pendingPayouts.length > 1) {
          // Multiple matches - need manual review
          matches.push({
            transactionId: txn.transactionId,
            possibleMatches: pendingPayouts,
            confidence: "LOW",
          });
        }
      }

      return NextResponse.json({ success: true, matches });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Error processing bulk action:", error);
    return NextResponse.json({ error: "Failed to process" }, { status: 500 });
  }
}
