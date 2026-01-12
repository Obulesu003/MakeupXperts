import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

// GET - Get artist profile for editing
export async function GET(
  request: NextRequest,
  props: { params: Promise<{ id: string }> },
) {
  const params = await props.params;
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Ensure user is accessing their own profile or is admin
  if (session.user.id !== params.id && session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const artist = await prisma.artist.findUnique({
      where: { userId: params.id },
      include: {
        portfolio: true,
      },
    });

    if (!artist) {
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });
    }

    return NextResponse.json(artist);
  } catch (error) {
    console.error("Error fetching artist:", error);
    return NextResponse.json(
      { error: "Failed to fetch artist profile" },
      { status: 500 },
    );
  }
}

// PATCH - Update artist profile
export async function PATCH(
  request: NextRequest,
  props: { params: Promise<{ id: string }> },
) {
  const params = await props.params;
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.user.id !== params.id && session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    // ADMIN STATUS UPDATE (Partial Update)
    if (body.status && session.user.role === "ADMIN") {
       const { status } = body;
       await prisma.artist.update({
         where: { userId: params.id },
         data: { status }
       });
       
       // Audit Log
       import("@/lib/audit").then(({ logAuditAction }) => {
           logAuditAction({
               action: status === "APPROVED" ? "ARTIST_APPROVED" : "ARTIST_REJECTED",
               resourceId: params.id, // This is userId here actually, confusing param name but correct logic
               resourceType: "ARTIST",
               userId: session.user.id, // Admin ID
               details: { targetUserId: params.id, newStatus: status }
           });
       });

       return NextResponse.json({ success: true, message: "Status updated" });
    }

    const {
      fullName,
      city,
      experience,
      bio,
      specialties,
      brands,
      instagram,
      facebook,
      profilePicture,
      videoIntroUrl,
      // New Pricing Fields
      bridalPackage,
      bridalHD,
      bridalAirbrush,
      partyPackage,
      partyHD,
      partyAirbrush,
      guestMakeup,
      bridalMehndi,
      customServices, // Array of objects
    } = body;

    const updatedArtist = await prisma.artist.update({
      where: { userId: params.id },
      data: {
        fullName,
        city,
        experience: parseFloat(experience),
        bio,
        brandsUsed: brands, 
        profilePicture,
        videoIntroUrl,
        socialLinks: JSON.stringify({ instagram, facebook }),
        
        // Detailed Pricing
        bridalPackage: bridalPackage ? parseFloat(bridalPackage) : null,
        bridalHD: bridalHD ? parseFloat(bridalHD) : null,
        bridalAirbrush: bridalAirbrush ? parseFloat(bridalAirbrush) : null,
        partyPackage: partyPackage ? parseFloat(partyPackage) : null,
        partyHD: partyHD ? parseFloat(partyHD) : null,
        partyAirbrush: partyAirbrush ? parseFloat(partyAirbrush) : null,
        guestMakeup: guestMakeup ? parseFloat(guestMakeup) : null,
        bridalMehndi: bridalMehndi ? parseFloat(bridalMehndi) : null,

        // Custom Services (Stored as JSON string)
        customServices: customServices ? JSON.stringify(customServices) : null,
        
        // Map specialties to existing field if needed, or keeping as is
        // We might want to store specialties in expertise or a new field, 
        // but for now let's assume 'expertise' field is used for keywords or we can add a new one. 
        // The previous code mapped serviceType to expertise. 
        // Let's keep expertise relevant.
        expertise: specialties ? specialties.join(", ") : "",
      },
    });

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully",
      artist: updatedArtist,
    });
  } catch (error: any) {
    console.error("Error updating artist:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update profile" },
      { status: 500 },
    );
  }
}
