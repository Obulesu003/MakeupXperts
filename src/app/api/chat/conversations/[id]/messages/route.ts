import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

// GET - List messages for a conversation
export async function GET(
  request: NextRequest,
  props: { params: Promise<{ id: string }> },
) {
  const params = await props.params;
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = params;

    // Verify access
    const conversation = await prisma.conversation.findUnique({
      where: { id },
      include: { artist: true },
    });

    if (!conversation) {
      return NextResponse.json({ error: "Not Found" }, { status: 404 });
    }

    // Check if user is participant
    const isParticipant =
      (!!session.user.id && conversation.customerId === session.user.id) ||
      (!!session.user.id && conversation.artist.userId === session.user.id);
    if (!isParticipant) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const messages = await prisma.message.findMany({
      where: { conversationId: id },
      orderBy: { createdAt: "asc" },
      include: {
        sender: {
          select: { name: true, profilePicture: true, image: true },
        },
      },
    });

    // Format
    const formatted = messages.map((msg) => ({
      id: msg.id,
      content: msg.content,
      senderId: msg.senderId,
      sender: {
        name: msg.sender.name || "User",
        profilePicture: msg.sender.profilePicture || msg.sender.image,
      },
      createdAt: msg.createdAt,
      isRead: msg.isRead,
    }));

    return NextResponse.json(formatted);
  } catch (error) {
    console.error("Error fetching messages:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}

// POST - Send a message
export async function POST(
  request: NextRequest,
  props: { params: Promise<{ id: string }> },
) {
  const params = await props.params;
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = params;
    const { content } = await request.json();

    if (!content || !content.trim()) {
      return NextResponse.json(
        { error: "Message cannot be empty" },
        { status: 400 },
      );
    }

    // Verify access (SECURITY: Access Check Required)
    const conversation = await prisma.conversation.findUnique({
      where: { id },
      include: { artist: true },
    });

    if (!conversation) {
      return NextResponse.json({ error: "Not Found" }, { status: 404 });
    }

    const isParticipant =
      (conversation.customerId === session.user.id) ||
      (conversation.artist.userId === session.user.id);
      
    if (!isParticipant) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Create Message
    const message = await prisma.message.create({
      data: {
        conversationId: id,
        senderId: session.user.id,
        content: content.trim(),
      },
      include: {
        sender: {
          select: { name: true, profilePicture: true, image: true },
        },
      },
    });

    // Update Conversation Timestamp
    await prisma.conversation.update({
      where: { id },
      data: { lastMessageAt: new Date() },
    });

    return NextResponse.json({
      id: message.id,
      content: message.content,
      senderId: message.senderId,
      sender: {
        name: message.sender.name || "User",
        profilePicture: message.sender.profilePicture || message.sender.image,
      },
      createdAt: message.createdAt,
      isRead: message.isRead,
    });
  } catch (error) {
    console.error("Error sending message:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
