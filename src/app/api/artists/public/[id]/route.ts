import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  props: { params: Promise<{ id: string }> },
) {
  const params = await props.params;
  try {
    const artist = await prisma.artist.findUnique({
      where: { id: params.id },
      include: {
        reviews: {
          include: {
            customer: {
              select: {
                name: true,
                profilePicture: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 20, // Performance: Limit reviews
        },
        portfolio: {
          take: 50,
          orderBy: { createdAt: "desc" },
        },
        _count: {
          select: {
            bookings: true,
            reviews: true,
          },
        },
      },
    });

    if (!artist) {
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });
    }

    // Calculate ratings
    const avgRating =
      artist.reviews.length > 0
        ? artist.reviews.reduce((sum, r) => sum + r.rating, 0) /
          artist.reviews.length
        : 0;

    // Parse social links if string
    let socialLinks = {};
    if (artist.socialLinks) {
      try {
        socialLinks = JSON.parse(artist.socialLinks);
      } catch (e) {
        // fallback if legacy
      }
    }

    // Security: Whitelist Public Fields ONLY (Prevents PII Leak)
    // Parse customServices JSON
    let customServices = [];
    if (artist.customServices) {
      try {
        customServices = JSON.parse(artist.customServices);
      } catch (e) { /* ignore parse errors */ }
    }

    const publicProfile = {
      id: artist.id,
      fullName: artist.fullName,
      profilePicture: artist.profilePicture,
      city: artist.city,
      area: artist.area,
      expertise: artist.expertise,
      experience: artist.experience,
      bio: artist.bio,
      // All Standard Pricing
      bridalPackage: artist.bridalPackage,
      bridalHD: artist.bridalHD,
      bridalAirbrush: artist.bridalAirbrush,
      partyPackage: artist.partyPackage,
      partyHD: artist.partyHD,
      partyAirbrush: artist.partyAirbrush,
      guestMakeup: artist.guestMakeup,
      bridalMehndi: artist.bridalMehndi,
      // Custom Services
      customServices,
      brandsUsed: artist.brandsUsed,
      offersCourses: artist.offersCourses,
      ownsSalon: artist.ownsSalon,
      portfolio: artist.portfolio,
      reviews: artist.reviews,
      socialLinks,
      avgRating,
      reviewCount: artist._count.reviews,
      certifiedBy: artist.certifiedBy, // Public credential
      videoIntroUrl: artist.videoIntroUrl, // Added for introduction video
      userId: artist.userId, // Required for client-side ownership check
    };

    return NextResponse.json(publicProfile, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (error) {
    console.error("Error fetching artist:", error);
    return NextResponse.json(
      { error: "Failed to fetch artist" },
      { status: 500 },
    );
  }
}
