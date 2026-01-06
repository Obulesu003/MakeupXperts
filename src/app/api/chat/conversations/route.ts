import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

// GET - List all conversations for the user
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { artist: true },
    });

    // Find conversations where user is either customer or artist
    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [
          { customerId: session.user.id },
          { artist: { userId: session.user.id } },
        ],
      },
      include: {
        artist: {
          include: {
            user: { select: { name: true, image: true, profilePicture: true } },
          },
        },
        customer: {
          select: { name: true, image: true, profilePicture: true },
        },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
      orderBy: { lastMessageAt: "desc" },
    });

    // Format for frontend
    const formatted = conversations.map((conv) => {
      const isArtist =
        user?.role === "ARTIST" && user.artist?.id === conv.artistId;
      const otherUser = isArtist
        ? {
            name: conv.customer.name,
            image: conv.customer.profilePicture || conv.customer.image,
          }
        : {
            name: conv.artist.user.name || "Artist",
            image: conv.artist.user.profilePicture || conv.artist.user.image,
          };

      return {
        id: conv.id,
        otherUser,
        lastMessage: conv.messages[0] || null,
        updatedAt: conv.lastMessageAt,
      };
    });

    return NextResponse.json(formatted);
  } catch (error) {
    console.error("Error fetching conversations:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}

// POST - Start or Get a conversation
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { artistId, customerId } = await request.json();

    // Logic:
    // If User is Customer calling, they send artistId (customer starts chat with artist)
    // If User is Artist calling, they send customerId (artist responding)

    let targetArtistId = artistId;
    let targetCustomerId = customerId;

    if (!targetArtistId && !targetCustomerId) {
      return NextResponse.json(
        { error: "Missing participant ID" },
        { status: 400 },
      );
    }

    // SECURITY: Validate the current user is a participant
    if (session.user.role === "CUSTOMER") {
      // Customers can only create conversations where THEY are the customer
      if (targetCustomerId && targetCustomerId !== session.user.id) {
        return NextResponse.json(
          { error: "Forbidden: Cannot impersonate another customer" },
          { status: 403 },
        );
      }
      targetCustomerId = session.user.id; // Always use session user as customer
    } else if (session.user.role === "ARTIST") {
      // Artists can only respond to customers, customerId must be provided
      const artist = await prisma.artist.findUnique({
        where: { userId: session.user.id },
      });
      if (!artist) {
        return NextResponse.json({ error: "Artist not found" }, { status: 404 });
      }
      if (targetArtistId && targetArtistId !== artist.id) {
        return NextResponse.json(
          { error: "Forbidden: Cannot impersonate another artist" },
          { status: 403 },
        );
      }
      targetArtistId = artist.id; // Always use session user's artist ID
    }

    // Check if exists
    let conversation = await prisma.conversation.findFirst({
      where: {
        artistId: targetArtistId,
        customerId: targetCustomerId,
      },
    });

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          artistId: targetArtistId,
          customerId: targetCustomerId,
        },
      });
    }

    return NextResponse.json({ id: conversation.id });
  } catch (error) {
    console.error("Error starting conversation:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
