// Customer Bookings History API
// GET /api/customer/dashboard/bookings

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status"); // COMPLETED, UPCOMING, CANCELLED
    const serviceType = searchParams.get("serviceType");
    const artistId = searchParams.get("artistId");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    // Build where clause
    const where: any = { customerId: userId };

    if (status) {
      if (status === "UPCOMING") {
        where.status = { in: ["PENDING", "CONFIRMED"] };
        where.eventDate = { gte: new Date() };
      } else if (status === "COMPLETED") {
        where.status = "COMPLETED";
      } else if (status === "CANCELLED") {
        where.status = "CANCELLED";
      }
    }

    if (serviceType) {
      where.serviceType = serviceType;
    }

    if (artistId) {
      where.artistId = artistId;
    }

    if (startDate || endDate) {
      where.eventDate = {};
      if (startDate) where.eventDate.gte = new Date(startDate);
      if (endDate) where.eventDate.lte = new Date(endDate);
    }

    // Get bookings
    const bookings = await prisma.booking.findMany({
      where,
      include: {
        artist: {
          select: {
            id: true,
            fullName: true,
            profilePicture: true,
            city: true,
          },
        },
        review: true,
      },
      orderBy: { eventDate: "desc" },
    });

    // Get analytics
    const analytics = await prisma.booking.aggregate({
      where: { customerId: userId, status: "COMPLETED" },
      _count: true,
    });

    const completionRate = await prisma.booking.groupBy({
      by: ["status"],
      where: { customerId: userId },
      _count: true,
    });

    const totalBookings = completionRate.reduce((sum, g) => sum + g._count, 0);
    const completedBookings =
      completionRate.find((g) => g.status === "COMPLETED")?._count || 0;

    // Get favorite service
    const serviceStats = await prisma.booking.groupBy({
      by: ["serviceType"],
      where: { customerId: userId, status: "COMPLETED" },
      _count: true,
      orderBy: { _count: { serviceType: "desc" } },
      take: 1,
    });

    // Get preferred artists
    const artistStats = await prisma.booking.groupBy({
      by: ["artistId"],
      where: { customerId: userId, status: "COMPLETED" },
      _count: true,
      orderBy: { _count: { artistId: "desc" } },
      take: 3,
    });

    const preferredArtists = await prisma.artist.findMany({
      where: {
        id: { in: artistStats.map((a) => a.artistId) },
      },
      select: {
        id: true,
        fullName: true,
        profilePicture: true,
      },
    });

    return NextResponse.json({
      success: true,
      bookings: bookings.map((b) => ({
        id: b.id,
        artist: b.artist,
        serviceType: b.serviceType,
        eventDate: b.eventDate,
        eventAddress: b.eventAddress,
        amount: Number(b.amount),
        status: b.status,
        paymentStatus: b.paymentStatus,
        review: b.review,
        createdAt: b.createdAt,
      })),
      analytics: {
        totalBookings,
        completionRate:
          totalBookings > 0 ? (completedBookings / totalBookings) * 100 : 0,
        favoriteService: serviceStats[0]?.serviceType || null,
        preferredArtists,
      },
    });
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
