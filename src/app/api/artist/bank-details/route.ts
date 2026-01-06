import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

// GET - Get artist's bank details
export async function GET() {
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

    return NextResponse.json({
      bankDetails: artist.bankDetails,
      hasDetails: !!artist.bankDetails,
    });
  } catch (error) {
    console.error("Error fetching bank details:", error);
    return NextResponse.json(
      { error: "Failed to fetch bank details" },
      { status: 500 },
    );
  }
}

// POST - Add/Update bank details
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ARTIST") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      accountHolderName,
      accountNumber,
      bankName,
      ifscCode,
      branchName,
      upiId,
    } = body;

    // Basic validation
    if (!accountHolderName || !accountNumber || !bankName || !ifscCode) {
      return NextResponse.json(
        {
          error:
            "Account holder name, account number, bank name, and IFSC are required",
        },
        { status: 400 },
      );
    }

    // IFSC validation (basic format check)
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifscCode.toUpperCase())) {
      return NextResponse.json(
        { error: "Invalid IFSC code format" },
        { status: 400 },
      );
    }

    const artist = await prisma.artist.findUnique({
      where: { userId: session.user.id },
    });

    if (!artist) {
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });
    }

    // Upsert bank details
    const bankDetails = await prisma.artistBankDetails.upsert({
      where: { artistId: artist.id },
      update: {
        accountHolderName,
        accountNumber,
        bankName,
        ifscCode: ifscCode.toUpperCase(),
        branchName,
        upiId,
        isVerified: false, // Reset verification on update
      },
      create: {
        artistId: artist.id,
        accountHolderName,
        accountNumber,
        bankName,
        ifscCode: ifscCode.toUpperCase(),
        branchName,
        upiId,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Bank details saved successfully",
      bankDetails,
    });
  } catch (error) {
    console.error("Error saving bank details:", error);
    return NextResponse.json(
      { error: "Failed to save bank details" },
      { status: 500 },
    );
  }
}
