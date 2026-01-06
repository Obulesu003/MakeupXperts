import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import prisma from "@/lib/prisma";
import authOptions from "@/lib/auth";
import { notifyFollowers } from "@/lib/notifications";

// GET: Fetch posts for an artist
export async function GET(
  req: Request,
  props: { params: Promise<{ artistId: string }> },
) {
  const params = await props.params;
  try {
    const { artistId } = params;

    const posts = await prisma.artistPost.findMany({
      where: { artistId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(posts);
  } catch (error) {
    console.error("Fetch Posts API Error:", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

// POST: Create a new post (Artist Only)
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
    const { content, image } = body;

    if (!content) {
      return new NextResponse("Content is required", { status: 400 });
    }

    // Create Post
    const post = await prisma.artistPost.create({
      data: {
        artistId: params.artistId,
        content,
        image,
      },
    });

    // Notify Followers
    await notifyFollowers(
      params.artistId,
      `New Update from ${artist.fullName}`,
      content.substring(0, 50) + (content.length > 50 ? "..." : ""),
      `/artists/${params.artistId}`,
    );

    return NextResponse.json(post);
  } catch (error) {
    console.error("Create Post API Error:", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
