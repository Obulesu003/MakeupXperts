import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

// POST - Parse bank statement and auto-match with pending payouts
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { transactions } = body;

    // Expected format: [{ date, amount, reference, description }]
    if (!Array.isArray(transactions) || transactions.length === 0) {
      return NextResponse.json(
        {
          error: "Please provide transactions array",
        },
        { status: 400 },
      );
    }

    // Get all pending payouts
    const pendingPayouts = await prisma.payout.findMany({
      where: {
        status: { in: ["PENDING", "PROCESSING"] },
      },
      include: {
        artist: {
          select: { fullName: true, phone: true },
        },
      },
    });

    const matches: any[] = [];
    const unmatched: any[] = [];

    for (const txn of transactions) {
      const txnAmount = parseFloat(txn.amount);

      if (isNaN(txnAmount) || txnAmount <= 0) {
        unmatched.push({ ...txn, reason: "Invalid amount" });
        continue;
      }

      // Find exact or close matches by amount
      const exactMatches = pendingPayouts.filter(
        (p) => Math.abs(Number(p.amount) - txnAmount) < 1, // Within ₹1 tolerance
      );

      if (exactMatches.length === 1) {
        // Single exact match - high confidence
        matches.push({
          transaction: txn,
          payout: exactMatches[0],
          confidence: "HIGH",
          matchType: "EXACT_AMOUNT",
        });
      } else if (exactMatches.length > 1) {
        // Multiple matches - need manual selection
        matches.push({
          transaction: txn,
          possiblePayouts: exactMatches,
          confidence: "LOW",
          matchType: "MULTIPLE_MATCHES",
        });
      } else {
        // No match found
        unmatched.push({ ...txn, reason: "No matching payout found" });
      }
    }

    // Auto-apply high confidence matches if requested
    const autoApply = body.autoApply === true;
    const applied: any[] = [];

    if (autoApply) {
      const highConfidenceMatches = matches.filter(
        (m) => m.confidence === "HIGH",
      );

      for (const match of highConfidenceMatches) {
        try {
          await prisma.payout.update({
            where: { id: match.payout.id },
            data: {
              status: "COMPLETED",
              transactionId:
                match.transaction.reference || `IMPORT-${Date.now()}`,
              processedAt: new Date(),
              notes: `Auto-matched from bank statement import. Desc: ${match.transaction.description || ""}`,
            },
          });
          applied.push(match.payout.id);
        } catch {
          // Skip failed updates
        }
      }
    }

    return NextResponse.json({
      success: true,
      summary: {
        totalTransactions: transactions.length,
        matchedHigh: matches.filter((m) => m.confidence === "HIGH").length,
        matchedLow: matches.filter((m) => m.confidence === "LOW").length,
        unmatched: unmatched.length,
        autoApplied: applied.length,
      },
      matches,
      unmatched,
    });
  } catch (error) {
    console.error("Error importing bank statement:", error);
    return NextResponse.json(
      {
        error: "Failed to import bank statement",
      },
      { status: 500 },
    );
  }
}
