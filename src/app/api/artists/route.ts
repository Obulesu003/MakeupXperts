import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET - List all approved artists with filters
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;

    const { searchParams } = new URL(request.url);
    
    // ... existing params ...
    const location = searchParams.get('location');
    const service = searchParams.get('service');
    const search = searchParams.get('search');
    const sort = searchParams.get('sort') || 'featured';
    
    // Pagination params
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');
    const skip = (page - 1) * limit;

    const where: any = {
      status: 'APPROVED'
    };

    if (location && location !== '') {
      // Search in both city and area for backward compatibility and better UX
      where.OR = [
        { city: { contains: location, mode: 'insensitive' } },
        { area: { contains: location, mode: 'insensitive' } }
      ];
    }

    if (service && service !== '') {
      where.expertise = { contains: service, mode: 'insensitive' };
    }
    const body = await request.json();

    const artist = await prisma.artist.create({
      data: {
        userId: body.userId,
        fullName: body.fullName,
        phone: body.phone,
        address: body.address,
        city: 'Bangalore',
        area: body.area,
        experience: parseInt(body.experience) || 0,
        expertise: Array.isArray(body.expertise) ? body.expertise.join(', ') : body.expertise,
        bridalPackage: body.bridalPackage ? parseFloat(body.bridalPackage) : null,
        bridalAirbrush: body.bridalAirbrush ? parseFloat(body.bridalAirbrush) : null,
        bridalHD: body.bridalHD ? parseFloat(body.bridalHD) : null,
        partyPackage: body.partyPackage ? parseFloat(body.partyPackage) : null,
        partyAirbrush: body.partyAirbrush ? parseFloat(body.partyAirbrush) : null,
        partyHD: body.partyHD ? parseFloat(body.partyHD) : null,
        guestMakeup: body.guestMakeup ? parseFloat(body.guestMakeup) : null,
        bridalMehndi: body.bridalMehndi ? parseFloat(body.bridalMehndi) : null,
        brandsUsed: body.brandsUsed || null,
        offersCourses: body.offersCourses || false,
        ownsSalon: body.ownsSalon || false,
        bio: body.bio || null,
        certifiedBy: body.certifiedBy || null,
        socialLinks: body.instagram || body.facebook || body.youtube 
          ? JSON.stringify({
              instagram: body.instagram,
              facebook: body.facebook,
              youtube: body.youtube
            })
          : null,
        status: 'PENDING'
      }
    });

    return NextResponse.json(artist, { status: 201 });
  } catch (error) {
    console.error('Error creating artist:', error);
    return NextResponse.json(
      { error: 'Failed to create artist profile' },
      { status: 500 }
    );
  }
}
