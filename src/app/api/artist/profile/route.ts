import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { rateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

// GET - Fetch artist profile
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ARTIST") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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

    // Parse social links and custom services if stored as string
    let socialLinks = {};
    let customServices = [];
    try {
      if (artist.socialLinks) {
        socialLinks = JSON.parse(artist.socialLinks);
      }
      if (artist.customServices) {
        customServices = JSON.parse(artist.customServices);
      }
    } catch (e) {}

    return NextResponse.json({ ...artist, socialLinks, customServices });
  } catch (error) {
    console.error("Error fetching profile:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}

// PATCH - Update artist profile
export async function PATCH(req: NextRequest) {
  // Rate Limiting
  const ip = getClientIp(req);
  const { allowed, retryAfter } = await rateLimit(ip, "user-update");
  if (!allowed) {
    return rateLimitResponse(retryAfter);
  }
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ARTIST") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();

    // Whitelist fields to allow update
    const {
      fullName,
      phone,
      address,
      city,
      area,
      experience,
      expertise,
      bridalPackage,
      bridalAirbrush,
      bridalHD,
      partyPackage,
      partyAirbrush,
      partyHD,
      guestMakeup,
      bridalMehndi,
      brandsUsed,
      offersCourses,
      ownsSalon,
      bio,
      socialLinks,
      customServices,
      profilePicture,
    } = body;

    const updatedArtist = await prisma.artist.update({
      where: { userId: session.user.id },
      data: {
        fullName,
        phone,
        address,
        city,
        area,
        experience,
        brandsUsed,
        bio,
        bridalPackage,
        partyPackage,
        bridalHD,
        bridalAirbrush,
        guestMakeup,
        offersCourses,
        ownsSalon,
        profilePicture,
        socialLinks: socialLinks ? JSON.stringify(socialLinks) : undefined,
        customServices: customServices
          ? JSON.stringify(customServices)
          : undefined,
      },
    });

    return NextResponse.json(updatedArtist);
  } catch (error) {
    console.error("Error updating profile:", error);
    return NextResponse.json(
      {
        error: "Failed to update profile",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
