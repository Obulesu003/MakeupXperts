import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic"; // Always fetch fresh data

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q");
    const service = searchParams.get("service");
    const dateStr = searchParams.get("date");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const city = searchParams.get("city");
    const rating = searchParams.get("rating");

    // Pagination
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;

    const where: Prisma.ArtistWhereInput = {
      status: "APPROVED", // Only show approved artists
    };

    // 1. Keyword Search (Name, Bio, City)
    if (q) {
      where.OR = [
        { fullName: { contains: q } }, // Case-insensitive by default in some DBs, explicit mode: 'insensitive' in Postgres, but this is SQLite
        { bio: { contains: q } },
        { city: { contains: q } },
      ];
    }

    // 2. Service Filter
    if (service) {
      // JSON filter or simple check? Schema has `customServices` as JSON string.
      // SQLite JSON search is tricky with Prisma.
      // Fallback: Filter in memory or use `expertise` field if it matches.
      // For MVP, if service matches "Bridal", we check if `bridalPackage` is set?

      const s = service.toUpperCase();
      if (s.includes("BRIDAL")) {
        where.OR = [
          { expertise: { contains: "BRIDAL" } },
          { bridalPackage: { not: null } },
        ];
      } else if (s.includes("PARTY")) {
        where.OR = [
          { expertise: { contains: "PARTY" } },
          { partyPackage: { not: null } },
        ];
      } else {
        // Search in expertise AND customServices (String JSON)
        where.OR = [
            { expertise: { contains: service, mode: 'insensitive' } },
            { customServices: { contains: service, mode: 'insensitive' } }
        ]
      }
    }

    // 3. Location Filter
    if (city) {
      where.city = { contains: city };
    }

    // 4. Price Filter (based on Bridal Package as anchor, or generic)
    if (minPrice || maxPrice) {
      where.bridalPackage = {
        gte: minPrice ? parseFloat(minPrice) : undefined,
        lte: maxPrice ? parseFloat(maxPrice) : undefined,
      };
    }

    // 5. Availability Filter (CRITICAL)
    if (dateStr) {
      const searchDate = new Date(dateStr);
      const startOfDay = new Date(searchDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(searchDate.setHours(23, 59, 59, 999));

      where.bookings = {
        none: {
          eventDate: {
            gte: startOfDay,
            lte: endOfDay,
          },
          status: { in: ["CONFIRMED", "COMPLETED"] },
        },
      };
    }

    // 6. Rating Filter (Manual Fetch & Filter, or relation?)
    // This is hard to do purely in DB without aggregate field.
    // We added `averageRating` to `User`? No, `Artist` doesn't have it explicitly synced?
    // Wait, Schema check: `User` has `averageRating`. `Artist` has relations.
    // Efficient way: Fetch artists, then filter. Or use the synced field if it exists.
    // `Artist` does not have `rating` field. `User` does. `Artist.user.averageRating`.
    // Let's filter by `user: { averageRating: { gte: rating } }`

    if (rating) {
      where.user = {
        averageRating: { gte: parseFloat(rating) },
      };
    }

    // 7. Sorting
    const sort = searchParams.get("sort");
    let orderBy: any = { featured: "desc" }; // Default

    if (sort === "PriceLowHigh") {
      orderBy = { bridalPackage: "asc" };
    } else if (sort === "PriceHighLow") {
      orderBy = { bridalPackage: "desc" };
    } else if (sort === "Rating") {
      orderBy = { user: { averageRating: "desc" } };
    }

    const [artists, total] = await prisma.$transaction([
      prisma.artist.findMany({
        where,
        include: {
          user: { select: { averageRating: true, totalReviews: true } },
          reviews: { select: { rating: true }, take: 1 }, // Preview one review?
        },
        skip,
        take: limit,
        orderBy,
      }),
      prisma.artist.count({ where }),
    ]);

    return NextResponse.json({
      artists: artists.map((a) => {
        // Parse custom services to append to expertise display
        let customExpertise = "";
        try {
          if (a.customServices) {
            const parsed = JSON.parse(a.customServices);
            if (Array.isArray(parsed)) {
              customExpertise = parsed.map((s: any) => s.name).join(", ");
            }
          }
        } catch (e) {
          // Ignore parse errors
        }

        const fullExpertise = [a.expertise, customExpertise].filter(Boolean).join(", ");

        return {
          id: a.id,
          name: a.fullName,
          city: a.city,
          area: a.area,
          image: a.profilePicture,
          price: a.bridalPackage, // Use generic 'price' field for card display
          rating: a.user.averageRating || 0,
          reviews: a.user.totalReviews || 0,
          expertise: fullExpertise,
        };
      }),
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    }, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (error) {
    console.error("Search API Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
