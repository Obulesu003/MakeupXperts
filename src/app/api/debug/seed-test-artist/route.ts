
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST() {
  try {
    const email = `test_artist_${Date.now()}@example.com`;
    const password = await bcrypt.hash('password123', 10);
    
    // Create User
    const user = await prisma.user.create({
      data: {
        email,
        password,
        name: 'Test Artist Session',
        role: 'ARTIST',
        phone: '9999999999',
        city: 'Bangalore',
        address: 'Test Address'
      }
    });

    // Create Artist
    const artist = await prisma.artist.create({
      data: {
        userId: user.id,
        fullName: 'Test Artist Session',
        city: 'Bangalore',
        experience: 5,
        expertise: 'HD',
        phone: '9999999999',
        address: 'Test Address'
      }
    });

    return NextResponse.json({ 
      success: true, 
      email, 
      password: 'password123',
      artistId: artist.id 
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
