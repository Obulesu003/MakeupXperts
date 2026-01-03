
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import authOptions from '@/lib/auth';

// POST: Toggle follow status
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const body = await req.json();
    const { artistId } = body;

    if (!artistId) {
      return new NextResponse('Artist ID required', { status: 400 });
    }

    // Check if valid artist
    const artist = await prisma.artist.findUnique({
      where: { id: artistId },
    });

    if (!artist) {
      return new NextResponse('Artist not found', { status: 404 });
    }

    // Check existing follow
    const existingFollow = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: session.user.id,
          followingId: artistId,
        },
      },
    });

    if (existingFollow) {
      // Unfollow
      await prisma.follow.delete({
        where: { id: existingFollow.id },
      });
      return NextResponse.json({ following: false });
    } else {
      // Follow
      await prisma.follow.create({
        data: {
          followerId: session.user.id,
          followingId: artistId,
        },
      });
      
      // Create notification for the artist? Optional.
      // Maybe simpler to just return status for now.
      
      return NextResponse.json({ following: true });
    }
  } catch (error) {
    console.error('Follow API Error:', error);
    return new NextResponse('Internal Error', { status: 500 });
  }
}

// GET: Check follow status
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const artistId = searchParams.get('artistId');

    if (!artistId) {
      return new NextResponse('Artist ID required', { status: 400 });
    }

    const follow = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: session.user.id,
          followingId: artistId,
        },
      },
    });

    return NextResponse.json({ following: !!follow });
  } catch (error) {
    console.error('Follow Status API Error:', error);
    return new NextResponse('Internal Error', { status: 500 });
  }
}
