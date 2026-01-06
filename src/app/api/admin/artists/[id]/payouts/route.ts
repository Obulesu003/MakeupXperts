import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  props: { params: Promise<{ id: string }> },
) {
  const params = await props.params;
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const artistId = params.id;
  if (!artistId) {
    return NextResponse.json({ error: "Artist ID required" }, { status: 400 });
  }

  try {
    const body = await req.json();
    const { amount, transactionId, notes, status } = body;

    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: "Valid amount required" },
        { status: 400 },
      );
    }

    // @ts-ignore - Payout model might not be in generated client yet
    const payout = await prisma.payout.create({
      data: {
        artistId,
        amount: parseFloat(amount),
        transactionId: transactionId || null,
        notes: notes || null,
        status: status || "COMPLETED", // Default to completed for manual entry
        processedAt: new Date(),
      },
    });

    return NextResponse.json(payout, { status: 201 });
  } catch (error) {
    console.error("Payout Creation Error:", error);
    return NextResponse.json(
      { error: "Failed to record payout" },
      { status: 500 },
    );
  }
}
