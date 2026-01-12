import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET - List all approved artists with filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const location = searchParams.get("location");
    const service = searchParams.get("service");
    // const search = searchParams.get('search'); // Unused currently
    // const sort = searchParams.get('sort') || 'featured'; // Unused currently

    // Allow admin to filter by status, default to APPROVED for public view
    const status = searchParams.get("status");

    // Pagination params
    const page = parseInt(searchParams.get("page") || "1");
    const limit = Math.min(parseInt(searchParams.get("limit") || "12"), 100); // CS-DOS: Cap limit at 100
    const skip = (page - 1) * limit;

    const where: any = {
      status: status || "APPROVED", // Use provided status or default to APPROVED
    };

    if (location && location !== "") {
      where.OR = [
        { city: { contains: location } }, // removed mode: insensitive for SQLite compat if needed, but Prisma usually handles it. optimizing for safety.
        // Actually mode: 'insensitive' is fine for Postgres. The user is on Postgres (based on earlier context).
        // I will keep it simple.
        { city: { contains: location } },
        { area: { contains: location } },
      ];
    }

    if (service && service !== "") {
      where.expertise = { contains: service };
    }

    // Get total count for pagination
    const total = await prisma.artist.count({ where });
    const totalPages = Math.ceil(total / limit);

    const artists = await prisma.artist.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        featured: "desc",
      },
      include: {
        reviews: {
          select: { rating: true },
        },
        portfolio: true, // Include portfolio items
        user: true, // Include user for email if needed by admin
      },
    });

    // Transform artists to include avgRating and totalReviews
    const transformedArtists = artists.map((artist) => {
      const ratings = artist.reviews.map((r) => r.rating);
      const avgRating =
        ratings.length > 0
          ? ratings.reduce((a, b) => a + b, 0) / ratings.length
          : 0;

      return {
        ...artist,
        avgRating,
        totalReviews: artist.reviews.length,
        reviews: undefined, // Remove raw reviews from response
      };
    });

    return NextResponse.json({
      artists: transformedArtists,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (error) {
    console.error("Error fetching artists:", error);
    return NextResponse.json(
      { error: "Failed to fetch artists" },
      { status: 500 },
    );
  }
}

// POST - Create New Artist (Registration)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Basic Validation
    if (!body.userId) return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    if (!body.fullName) return NextResponse.json({ error: "Full Name is required" }, { status: 400 });
    if (!body.phone) return NextResponse.json({ error: "Phone number is required" }, { status: 400 });

    // Check if artist already exists for this user
    const existingArtist = await prisma.artist.findUnique({
      where: { userId: body.userId }
    });

    if (existingArtist) {
      console.log(`[API] Artist profile already exists for user ${body.userId}`);
      return NextResponse.json(existingArtist, { status: 200 }); // Resume/Idempotent
    }

    const artist = await prisma.artist.create({
      data: {
        userId: body.userId,
        fullName: body.fullName,
        phone: body.phone,
        address: body.address,
        city: "Bangalore",
        area: body.area,

        experience: parseInt(body.experience) || 0,
        expertise: Array.isArray(body.expertise)
          ? body.expertise.join(", ")
          : body.expertise,

        // Pricing
        bridalPackage: body.bridalPackage
          ? parseFloat(body.bridalPackage)
          : null,
        bridalAirbrush: body.bridalAirbrush
          ? parseFloat(body.bridalAirbrush)
          : null,
        bridalHD: body.bridalHD ? parseFloat(body.bridalHD) : null,
        partyPackage: body.partyPackage ? parseFloat(body.partyPackage) : null,

        // Verification Fields (Updated)
        aadhaarNumber: body.aadhaarNumber || null,
        panNumber: body.panNumber || null,

        aadhaarFrontUrl: body.aadhaarFrontUrl || null,
        aadhaarBackUrl: body.aadhaarBackUrl || null,
        panCardUrl: body.panCardUrl || null,
        idProofUrl: body.aadhaarFrontUrl || null, // Deprecated fallback

        certificationUrl: body.certificationUrl || null,
        videoIntroUrl: body.videoIntroUrl || null,
        profilePicture: body.profilePicture || null,

        brandsUsed: body.brandsUsed || null,
        offersCourses: body.offersCourses || false,
        ownsSalon: body.ownsSalon || false,
        bio: body.bio || null,
        certifiedBy: body.certifiedBy || null,
        customServices: body.customServices || null, // Map custom services JSON
        socialLinks:
          body.instagram || body.facebook
            ? JSON.stringify({
                instagram: body.instagram,
                facebook: body.facebook,
              })
            : null,
        status: "PENDING",
      },
      include: {
        user: true, // Fetch user to get email for notification
      },
    });
    
    // 4. Process Service Portfolio Images
    if (body.servicePortfolio && typeof body.servicePortfolio === "object") {
       const portfolioPromises: any[] = [];
       
       Object.entries(body.servicePortfolio).forEach(([serviceName, urls]) => {
          if (Array.isArray(urls)) {
             urls.forEach((url: string) => {
                if (url && typeof url === "string") {
                   portfolioPromises.push(
                      prisma.portfolioItem.create({
                         data: {
                            artistId: artist.id,
                            type: "IMAGE",
                            url: url,
                            category: serviceName, // Use service name as category
                            isRegistrationUpload: true,
                            title: `${serviceName} Portfolio`,
                         }
                      })
                   );
                }
             });
          }
       });
       
       if (portfolioPromises.length > 0) {
          await Promise.allSettled(portfolioPromises);
       }
    }

    // Notify Admin & Artist
    import("@/lib/emailNotifications").then(({ sendAdminNewArtistNotification, sendArtistRegistrationEmail }) => {
      sendAdminNewArtistNotification(
        artist.fullName,
        artist.user.email,
        artist.phone,
        artist.city
      ).catch(console.error);

      sendArtistRegistrationEmail(
        artist.user.email,
        artist.fullName
      ).catch(console.error);
    });

    // Audit Log
    import("@/lib/audit").then(({ logAuditAction }) => {
        // Need to import getClientIp here or pass it in. 
        // Since we are inside the handler, better to import getClientIp at top or here.
        // For simplicity let's just grab IP if possible or simple marker.
        const ip = request.headers.get("x-forwarded-for") || "unknown";
        logAuditAction({
            action: "ARTIST_REGISTERED",
            resourceId: artist.id,
            resourceType: "ARTIST",
            userId: artist.userId,
            ip,
            details: {
                name: artist.fullName,
                phone: artist.phone, 
                city: artist.city,
                services: artist.expertise
            }
        });
    });

    // 5. Update User Role to ARTIST (Critical for Dashboard Access)
    await prisma.user.update({
      where: { id: body.userId },
      data: { role: "ARTIST" }
    });

    return NextResponse.json(artist, { status: 201 });
  } catch (error) {
    console.error("Error creating artist:", error);
    return NextResponse.json(
      { error: "Failed to create artist profile" },
      { status: 500 },
    );
  }
}
