import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import prisma from "@/lib/prisma";
import authOptions from "@/lib/auth";

// POST: Add item to portfolio
export async function POST(
  req: Request,
  props: { params: Promise<{ artistId: string }> },
) {
  const params = await props.params;
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Verify ownership
    const artist = await prisma.artist.findUnique({
      where: { userId: session.user.id },
    });

    if (!artist || artist.id !== params.artistId) {
      return new NextResponse("Unauthorized: Not the artist", { status: 403 });
    }

    const body = await req.json();
    const { url, type, category, title, caption } = body;

    if (!url || !type || !category) {
      return new NextResponse("Missing required fields", { status: 400 });
    }

    const item = await prisma.portfolioItem.create({
      data: {
        artistId: params.artistId,
        url,
        type,
        category,
        title,
        caption,
      },
    });

    return NextResponse.json(item);
  } catch (error) {
    console.error("Create Portfolio Item API Error:", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

// GET: Fetch portfolio items (if needed separately, though usually fetched with artist)
export async function GET(
  req: Request,
  props: { params: Promise<{ artistId: string }> },
) {
  const params = await props.params;
  try {
    const items = await prisma.portfolioItem.findMany({
      where: { artistId: params.artistId },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(items);
  } catch (error) {
    console.error("Fetch Portfolio API Error:", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
