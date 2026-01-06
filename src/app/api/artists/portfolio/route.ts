import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

// POST - Add portfolio item
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ARTIST") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { imageUrl, description } = body;

    // Validate inputs
    if (!imageUrl || typeof imageUrl !== "string" || !imageUrl.startsWith("http")) {
      return NextResponse.json(
        { error: "Invalid image URL" },
        { status: 400 },
      );
    }

    if (description && description.length > 500) {
      return NextResponse.json(
        { error: "Description too long (max 500 chars)" },
        { status: 400 },
      );
    }

    const artist = await prisma.artist.findUnique({
      where: { userId: session.user.id },
    });

    if (!artist) {
      return NextResponse.json(
        { error: "Artist profile not found" },
        { status: 404 },
      );
    }

    const portfolioItem = await prisma.portfolioItem.create({
      data: {
        artistId: artist.id,
        type: "IMAGE", // Defaulting to IMAGE as type is required
        url: imageUrl,
        caption: description, // Map description to caption as description field does not exist
        category: "BRIDAL", // Defaulting category as it is required
      },
    });

    return NextResponse.json(portfolioItem);
  } catch (error) {
    console.error("Error adding portfolio item:", error);
    return NextResponse.json(
      { error: "Failed to add portfolio item" },
      { status: 500 },
    );
  }
}

// DELETE - Remove portfolio item
export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ARTIST") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Item ID required" }, { status: 400 });
    }

    // Verify ownership
    const item = await prisma.portfolioItem.findUnique({
      where: { id },
      include: { artist: true },
    });

    if (!item || !item.artist || item.artist.userId !== session.user.id) {
      return NextResponse.json(
        { error: "Item not found or unauthorized" },
        { status: 404 },
      );
    }

    await prisma.portfolioItem.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Item deleted" });
  } catch (error) {
    console.error("Error deleting portfolio item:", error);
    return NextResponse.json(
      { error: "Failed to delete item" },
      { status: 500 },
    );
  }
}
