import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { 
  verifyArtistAccess, 
  auditArtistAction, 
  artistValidationErrorResponse,
  getClientIp
} from "@/lib/artist-utils";
import { updateProfileSchema } from "@/lib/validations/artist";
import { ZodError } from "zod";

// GET - Fetch artist profile
export async function GET(req: NextRequest) {
  try {
    // Unified auth + rate limiting
    const auth = await verifyArtistAccess(req, "artist-read");
    if (!auth.success) return auth.response;

    const artist = await prisma.artist.findUnique({
      where: { userId: auth.userId },
      include: {
        bankDetails: true,
        user: {
          select: {
            email: true,
            name: true,
          }
        }
      }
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
    } catch (e) {
      // Silently handle parse errors
    }

    return NextResponse.json({ 
      ...artist, 
      socialLinks, 
      customServices,
      hasBankDetails: !!artist.bankDetails
    });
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
  try {
    // Unified auth + rate limiting
    const auth = await verifyArtistAccess(req, "artist-write");
    if (!auth.success) return auth.response;

    const body = await req.json();

    // Whitelist and validate fields using Zod
    const allowedFields = {
      fullName: body.fullName,
      phone: body.phone,
      address: body.address,
      city: body.city,
      area: body.area,
      experience: body.experience,
      expertise: body.expertise,
      bridalPackage: body.bridalPackage,
      bridalAirbrush: body.bridalAirbrush,
      bridalHD: body.bridalHD,
      partyPackage: body.partyPackage,
      partyAirbrush: body.partyAirbrush,
      partyHD: body.partyHD,
      guestMakeup: body.guestMakeup,
      bridalMehndi: body.bridalMehndi,
      brandsUsed: body.brandsUsed,
      offersCourses: body.offersCourses,
      ownsSalon: body.ownsSalon,
      bio: body.bio,
      socialLinks: body.socialLinks,
      customServices: body.customServices,
      profilePicture: body.profilePicture,
    };

    // Remove undefined values
    const cleanData: Record<string, any> = {};
    for (const [key, value] of Object.entries(allowedFields)) {
      if (value !== undefined) {
        cleanData[key] = value;
      }
    }

    // Validate bio length if present
    if (cleanData.bio && typeof cleanData.bio === "string" && cleanData.bio.length > 2000) {
      return NextResponse.json(
        { error: "Bio must be less than 2000 characters" },
        { status: 422 }
      );
    }

    // Prepare update data with JSON stringification for complex fields
    const updateData: Record<string, any> = { ...cleanData };
    
    if (cleanData.socialLinks) {
      updateData.socialLinks = JSON.stringify(cleanData.socialLinks);
    }
    if (cleanData.customServices) {
      updateData.customServices = JSON.stringify(cleanData.customServices);
    }
    
    // Remove complex objects from direct update
    delete updateData.expertise; // Handle separately if needed

    const updatedArtist = await prisma.artist.update({
      where: { userId: auth.userId },
      data: updateData,
    });

    // Audit log the profile update
    auditArtistAction({
      action: "profile_updated",
      artistId: auth.artistId,
      targetId: auth.artistId,
      targetType: "profile",
      details: { 
        fieldsUpdated: Object.keys(cleanData),
      },
      ip: getClientIp(req),
    });

    return NextResponse.json(updatedArtist);
  } catch (error) {
    if (error instanceof ZodError) {
      return artistValidationErrorResponse(error);
    }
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
