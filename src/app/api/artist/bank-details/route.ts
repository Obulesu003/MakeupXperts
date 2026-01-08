import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { 
  verifyArtistAccess, 
  auditArtistAction, 
  artistValidationErrorResponse,
  getClientIp
} from "@/lib/artist-utils";
import { bankDetailsSchema } from "@/lib/validations/artist";
import { ZodError } from "zod";

// GET - Get artist's bank details
export async function GET(req: NextRequest) {
  try {
    // Unified auth + rate limiting (sensitive data)
    const auth = await verifyArtistAccess(req, "artist-sensitive");
    if (!auth.success) return auth.response;

    const artist = await prisma.artist.findUnique({
      where: { userId: auth.userId },
      include: { bankDetails: true },
    });

    if (!artist) {
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });
    }

    // Mask account number for security
    let maskedDetails = null;
    if (artist.bankDetails) {
      const { accountNumber, ...rest } = artist.bankDetails;
      maskedDetails = {
        ...rest,
        accountNumber: accountNumber ? 
          "XXXX" + accountNumber.slice(-4) : 
          null,
        fullAccountNumberLength: accountNumber?.length || 0,
      };
    }

    return NextResponse.json({
      bankDetails: maskedDetails,
      hasDetails: !!artist.bankDetails,
      isVerified: artist.bankDetails?.isVerified || false,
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
export async function POST(req: NextRequest) {
  try {
    // Unified auth + rate limiting (sensitive operation)
    const auth = await verifyArtistAccess(req, "artist-sensitive");
    if (!auth.success) return auth.response;

    const body = await req.json();

    // Validate with Zod schema
    let validatedData;
    try {
      validatedData = bankDetailsSchema.parse(body);
    } catch (error) {
      if (error instanceof ZodError) {
        return artistValidationErrorResponse(error);
      }
      throw error;
    }

    const {
      accountHolderName,
      accountNumber,
      bankName,
      ifscCode,
      branchName,
      accountType,
    } = validatedData;

    // Additional UPI validation if provided
    let upiId = body.upiId;
    if (upiId && typeof upiId === "string") {
      // Basic UPI format: name@bank
      if (!/^[\w.-]+@[\w]+$/.test(upiId)) {
        return NextResponse.json(
          { error: "Invalid UPI ID format" },
          { status: 400 }
        );
      }
    }

    const artist = await prisma.artist.findUnique({
      where: { userId: auth.userId },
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
        branchName: branchName || null,
        upiId: upiId || null,
        isVerified: false, // Reset verification on update
        updatedAt: new Date(),
      },
      create: {
        artistId: artist.id,
        accountHolderName,
        accountNumber,
        bankName,
        ifscCode: ifscCode.toUpperCase(),
        branchName: branchName || null,
        upiId: upiId || null,
      },
    });

    // Audit log the bank details update
    auditArtistAction({
      action: "bank_details_updated",
      artistId: auth.artistId,
      targetId: bankDetails.id,
      targetType: "bank",
      details: { 
        bankName,
        accountLast4: accountNumber.slice(-4),
      },
      ip: getClientIp(req),
    });

    // Return masked response
    return NextResponse.json({
      success: true,
      message: "Bank details saved successfully. Verification pending.",
      bankDetails: {
        id: bankDetails.id,
        accountHolderName: bankDetails.accountHolderName,
        accountNumber: "XXXX" + accountNumber.slice(-4),
        bankName: bankDetails.bankName,
        ifscCode: bankDetails.ifscCode,
        branchName: bankDetails.branchName,
        isVerified: bankDetails.isVerified,
      },
    });
  } catch (error) {
    console.error("Error saving bank details:", error);
    return NextResponse.json(
      { error: "Failed to save bank details" },
      { status: 500 },
    );
  }
}
