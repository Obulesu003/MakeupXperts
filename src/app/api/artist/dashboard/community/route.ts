import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ARTIST") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const artist = await prisma.artist.findUnique({
      where: { userId: session.user.id },
      include: {
        _count: {
          select: {
            followers: true,
            reviews: true,
          },
        },
        followers: {
          take: 5,
          orderBy: { createdAt: "desc" },
          include: {
            follower: {
              select: {
                id: true,
                name: true,
                profilePicture: true,
                createdAt: true,
              },
            },
          },
        },
        reviews: {
          take: 5,
          orderBy: { createdAt: "desc" },
          include: {
            customer: {
              select: {
                id: true,
                name: true,
                profilePicture: true,
              },
            },
          },
        },
      },
    });

    if (!artist) {
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });
    }

    // Calculate Average Rating
    const avgRating = await prisma.review.aggregate({
      where: { artistId: artist.id },
      _avg: { rating: true },
    });

    return NextResponse.json({
      stats: {
        totalFollowers: artist._count.followers,
        avgRating: avgRating._avg.rating || 0,
        profileViews: artist.profileViews,
        totalReviews: artist._count.reviews,
      },
      followers: artist.followers.map((f) => ({
        id: f.follower.id,
        name: f.follower.name || "Anonymous",
        image: f.follower.profilePicture,
        since: f.createdAt,
      })),
      reviews: artist.reviews.map((r) => ({
        id: r.id,
        author: r.customer.name || "Anonymous",
        rating: r.rating,
        text: r.comment,
        date: r.createdAt,
      })),
    });
  } catch (error) {
    console.error("Error fetching community data:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
