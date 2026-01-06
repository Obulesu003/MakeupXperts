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
    const {
      fullName,
      city,
      experience,
      bio,
      serviceType,
      price,
      specialties,
      brands,
      instagram,
      facebook,
    } = body;

    const updatedArtist = await prisma.artist.update({
      where: { userId: params.id },
      data: {
        fullName,
        city,
        experience: parseFloat(experience),
        bio,
        expertise: serviceType, // Map to expertise
        bridalPackage: parseFloat(price), // Map to bridalPackage as default
        brandsUsed: brands, // Map to brandsUsed
        socialLinks: JSON.stringify({ instagram, facebook }), // Map to socialLinks JSON
      },
    });

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully",
      artist: updatedArtist,
    });
  } catch (error) {
    console.error("Error updating artist:", error);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 },
    );
  }
}
