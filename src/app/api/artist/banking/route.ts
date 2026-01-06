import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET - Fetch current banking details
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ARTIST") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const artist = await prisma.artist.findUnique({
      where: { userId: session.user.id },
    });

    if (!artist) {
      return NextResponse.json(
        { error: "Artist profile not found" },
        { status: 404 },
      );
    }

    // @ts-ignore - DB push might not have fully regenerated client types for intellisense
    const bankDetails = await prisma.artistBankDetails.findUnique({
      where: { artistId: artist.id },
    });

    return NextResponse.json(bankDetails || {});
  } catch (error) {
    console.error("Error fetching bank details:", error);
    return NextResponse.json(
      { error: "Failed to fetch details" },
      { status: 500 },
    );
  }
}

// POST - Update banking details
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ARTIST") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      accountHolderName,
      accountNumber,
      bankName,
      ifscCode,
      branchName,
      upiId,
    } = body;

    // Basic Validation
    if (!accountHolderName || !accountNumber || !bankName || !ifscCode) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const artist = await prisma.artist.findUnique({
      where: { userId: session.user.id },
    });

    if (!artist) {
      return NextResponse.json(
        { error: "Artist profile not found" },
        { status: 404 },
      );
    }

    // Upsert: Create or Update
    // @ts-ignore
    const bankDetails = await prisma.artistBankDetails.upsert({
      where: { artistId: artist.id },
      update: {
        accountHolderName,
        accountNumber,
        bankName,
        ifscCode,
        branchName: branchName || null,
        upiId: upiId || null,
      },
      create: {
        artistId: artist.id,
        accountHolderName,
        accountNumber,
        bankName,
        ifscCode,
        branchName: branchName || null,
        upiId: upiId || null,
      },
    });

    return NextResponse.json({ success: true, bankDetails });
  } catch (error) {
    console.error("Error saving bank details:", error);
    return NextResponse.json(
      { error: "Failed to save details" },
      { status: 500 },
    );
  }
}
