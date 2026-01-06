import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ARTIST") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const blocks = await prisma.availability.findMany({
      where: {
        artist: { userId: session.user.id },
        date: { gte: new Date() }, // Only future blocks
      },
      orderBy: { date: "asc" },
    });
    return NextResponse.json(blocks);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ARTIST") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const artist = await prisma.artist.findUnique({
      where: { userId: session.user.id },
    });

    if (!artist)
      return NextResponse.json({ error: "Artist not found" }, { status: 404 });

    const { date, slot } = await req.json();

    const block = await prisma.availability.create({
      data: {
        artistId: artist.id,
        date: new Date(date),
        slot,
        isBooked: false, // This is a manual block, slightly confusing naming in schema but works
      },
    });

    return NextResponse.json(block);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create block" },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ARTIST") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  try {
    // Verify ownership
    const block = await prisma.availability.findUnique({
      where: { id },
      include: { artist: true },
    });

    if (!block || block.artist.userId !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await prisma.availability.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
