import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

// GET - Get artist availability
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const artistId = searchParams.get("artistId");

  // If artistId provided, public can view (for booking)
  // If not, artist views their own
  const targetId = artistId || session.user.id;

  try {
    // Get availability based on userId
    const artist = await prisma.artist.findUnique({
      where: { userId: targetId },
    });

    if (!artist)
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });

    const availability = await prisma.availability.findMany({
      where: { artistId: artist.id },
    });

    // Also get existing bookings to show busy slots
    const bookings = await prisma.booking.findMany({
      where: {
        artistId: artist.id,
        status: { in: ["CONFIRMED", "PENDING"] },
        eventDate: { gte: new Date() }, // Only future bookings
      },
      select: {
        eventDate: true,
      },
    });

    return NextResponse.json({ availability, bookings });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch availability" },
      { status: 500 },
    );
  }
}

// POST - Set availability (Artist only)
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ARTIST") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { date, slot, isBooked } = body;

    const artist = await prisma.artist.findUnique({
      where: { userId: session.user.id },
    });

    if (!artist)
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });

    // Check if entry exists for this date and slot
    const existing = await prisma.availability.findFirst({
      where: {
        artistId: artist.id,
        date: new Date(date),
        slot,
      },
    });

    if (existing) {
      const updated = await prisma.availability.update({
        where: { id: existing.id },
        data: { isBooked },
      });
      return NextResponse.json(updated);
    } else {
      const created = await prisma.availability.create({
        data: {
          artistId: artist.id,
          date: new Date(date),
          slot,
          isBooked: isBooked || false,
        },
      });
      return NextResponse.json(created);
    }
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to set availability" },
      { status: 500 },
    );
  }
}

// DELETE - Remove availability (mark as default/unavailable)
export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ARTIST") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id)
      return NextResponse.json({ error: "ID required" }, { status: 400 });

    // SECURITY: Get artist profile for current user
    const artist = await prisma.artist.findUnique({
      where: { userId: session.user.id },
    });

    if (!artist) {
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });
    }

    // SECURITY: Verify that the availability belongs to this artist (IDOR fix)
    const availability = await prisma.availability.findUnique({
      where: { id },
    });

    if (!availability) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    if (availability.artistId !== artist.id) {
      return NextResponse.json(
        { error: "Forbidden: Not your availability" },
        { status: 403 }
      );
    }

    await prisma.availability.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
