import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { artistProfileSchema } from "@/lib/validations/artist";
import { z } from "zod";
import { rateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  // Rate Limiting - Critical for profile creation
  const ip = getClientIp(req);
  const { allowed, retryAfter } = await rateLimit(ip, "write");
  if (!allowed) {
    return rateLimitResponse(retryAfter);
  }

  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();

    // 1. Zod Validation (Strict Schema)
    // This prevents Mass Assignment by checking exact fields in the schema.
    let validatedData;
    try {
      validatedData = artistProfileSchema.parse(body);
    } catch (zodError) {
      if (zodError instanceof z.ZodError) {
        return NextResponse.json(
          {
            error: "Validation failed",
            details: zodError.errors,
          },
          { status: 400 },
        );
      }
      throw zodError;
    }

    // Destructure validated data
    const {
      fullName,
      phone,
      address,
      city,
      area,
      experience,
      expertise,
      customExpertise,
      bio,
      instagram,
      facebook,
      aadhaarNumber,
      panNumber,
      profilePicture,
      aadhaarFrontUrl,
      aadhaarBackUrl,
      panCardUrl,
      certificationUrl,
      videoIntroUrl,
      bridalPackage,
      bridalHD,
      partyPackage,
      bridalAirbrush,
    } = validatedData;

    const userEmail = session.user.email;

    // 2. BACKEND VERIFICATION CHECK (Phone)
    const normalizedPhone = `+91${phone}`;
    const verificationRecord = await prisma.otpVerification.findUnique({
      where: {
        identifier_type: {
          identifier: normalizedPhone,
          type: "PHONE",
        },
      },
    });

    if (!verificationRecord || !verificationRecord.verified) {
      return NextResponse.json(
        { error: "Phone number verification failed. Please verify OTP first." },
        { status: 400 },
      );
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { email: userEmail },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Check if artist profile already exists
    const existingArtist = await prisma.artist.findUnique({
      where: { userId: user.id },
    });

    if (existingArtist) {
      return NextResponse.json(
        { error: "Artist profile already exists" },
        { status: 400 },
      );
    }

    // Start transaction to create Artist and update User
    const result = await prisma.$transaction(async (tx) => {
      // Combine expertise
      const expertiseList = [...expertise, ...(customExpertise || [])];

      // 3. Create Artist Record
      const artist = await tx.artist.create({
        data: {
          userId: user.id,
          fullName,
          phone,
          address,
          city,
          area,
          experience,
          expertise: expertiseList.join(", "),
          bio: bio || null,

          socialLinks:
            instagram || facebook
              ? JSON.stringify({ instagram, facebook })
              : null,

          aadhaarNumber,
          panNumber: panNumber || null,
          aadhaarFrontUrl,
          aadhaarBackUrl,
          panCardUrl,
          idProofUrl: aadhaarFrontUrl,
          certificationUrl: certificationUrl || null,
          videoIntroUrl: videoIntroUrl || null,

          bridalPackage: bridalPackage || null,
          bridalHD: bridalHD || null,
          bridalAirbrush: bridalAirbrush || null,
          partyPackage: partyPackage || null,

          status: "PENDING",
          featured: false,
        },
      });

      // 4. Update User Record
      const updatedUser = await tx.user.update({
        where: { id: user.id },
        data: {
          role: "ARTIST",
          isProfileComplete: true,
          phone,
          phoneVerified: new Date(),
          address,
          city,
          area,
          name: fullName,
          profilePicture: profilePicture || user.profilePicture,
        },
      });

      return { artist, user: updatedUser };
    });

    return NextResponse.json({
      success: true,
      message: "Artist profile created successfully",
      data: result,
    });
  } catch (error: any) {
    console.error("Artist Profile Completion Error:", error);
    return NextResponse.json(
      {
        error: "Internal Server Error",
        details: error.message,
      },
      { status: 500 },
    );
  }
}
