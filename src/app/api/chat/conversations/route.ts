import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { rateLimit } from '@/lib/rate-limit';

// GET: List all conversations for the current user
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { user } = session;
    const isArtist = user.role === 'ARTIST';

    const conversations = await prisma.conversation.findMany({
      where: isArtist 
        ? { artist: { userId: user.id } }
        : { customerId: user.id },
      include: {
        artist: { select: { fullName: true, profilePicture: true } },
        customer: { select: { name: true, profilePicture: true } },
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' }
        }
      },
      orderBy: { lastMessageAt: 'desc' }
    });

    const formattedConversations = conversations.map(c => ({
      id: c.id,
      otherUser: isArtist 
        ? { name: c.customer.name, image: c.customer.profilePicture }
        : { name: c.artist.fullName, image: c.artist.profilePicture },
      lastMessage: c.messages[0] || null,
      updatedAt: c.updatedAt
    }));

    return NextResponse.json(formattedConversations);
  } catch (error) {
    console.error('Error fetching conversations:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// POST: Start a new conversation (Customer only)
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Rate Limiting
    const ip = (req as any).ip || req.headers.get('x-forwarded-for') || 'unknown';
    if (!rateLimit(ip)) {
       return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
    }

    const body = await req.json();
    const { artistId } = body;

    if (!artistId) {
      return NextResponse.json({ error: 'Artist ID required' }, { status: 400 });
    }

    // Check if conversation exists
    let conversation = await prisma.conversation.findUnique({
      where: {
        artistId_customerId: {
          artistId,
          customerId: session.user.id
        }
      }
    });

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          artistId,
          customerId: session.user.id
        }
      });
    }

    return NextResponse.json(conversation);
  } catch (error) {
    console.error('Error creating conversation:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
