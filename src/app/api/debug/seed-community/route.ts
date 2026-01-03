import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized. Please login.' }, { status: 401 });
    }

    const artistUserId = session.user.id;
    
    // Find or Create Artist Profile
    let artist = await prisma.artist.findUnique({ where: { userId: artistUserId } });

    if (!artist) {
      console.log('🌱 Creating missing Artist profile for user...');
      const user = await prisma.user.findUnique({ where: { id: artistUserId } });
      if (user) {
          // Promote user to ARTIST role if not already
          if (user.role !== 'ARTIST') {
              await prisma.user.update({
                  where: { id: artistUserId },
                  data: { role: 'ARTIST' }
              });
          }

          artist = await prisma.artist.create({
              data: {
                  userId: artistUserId,
                  fullName: user.name || 'New Artist',
                  phone: user.phone || '9999999999',
                  city: 'Bangalore',
                  address: '123 Studio Address',
                  experience: 1,
                  expertise: 'BOTH',
                  status: 'APPROVED',
                  profileViews: 0
              }
          });
      } else {
         return NextResponse.json({ error: 'User record not found' }, { status: 404 });
      }
    }

    console.log('🌱 Seeding community data for artist:', artist.fullName);

    // 1. Create Fake Customers for Followers/Reviews
    const password = await bcrypt.hash('password123', 10);
    const fakeUsers = await Promise.all([
      prisma.user.upsert({
        where: { email: 'fake1@example.com' },
        update: {},
        create: {
          email: 'fake1@example.com',
          name: 'Sarah Jen',
          password,
          role: 'CUSTOMER',
          profilePicture: 'https://randomuser.me/api/portraits/women/44.jpg'
        }
      }),
      prisma.user.upsert({
        where: { email: 'fake2@example.com' },
        update: {},
        create: {
          email: 'fake2@example.com',
          name: 'Emily Rose',
          password,
          role: 'CUSTOMER',
          profilePicture: 'https://randomuser.me/api/portraits/women/68.jpg'
        }
      }),
      prisma.user.upsert({
        where: { email: 'fake3@example.com' },
        update: {},
        create: {
          email: 'fake3@example.com',
          name: 'Jessica Lee',
          password,
          role: 'CUSTOMER',
          profilePicture: 'https://randomuser.me/api/portraits/women/22.jpg'
        }
      })
    ]);

    // 2. Add Followers
    for (const user of fakeUsers) {
      try {
        await prisma.follow.create({
          data: {
            followerId: user.id,
            followingId: artist.id
          }
        });
      } catch (e) { /* Ignore duplicates */ }
    }

    // 3. Add Reviews
    const reviewsData = [
      { text: "Absolutely loved the makeup! Highly recommended.", rating: 5, user: fakeUsers[0] },
      { text: "Very professional and punctual. Great work.", rating: 5, user: fakeUsers[1] },
      { text: "Good experience overall, but a bit pricey.", rating: 4, user: fakeUsers[2] }
    ];

    for (const data of reviewsData) {
        // We need a dummy booking for the review constraint if it exists, or just create review
        // Schema has bookingId as unique optional. Let's create without bookingId if allowed or create dummy booking.
        // Review model: bookingId String? @unique. So we can omit it.
        await prisma.review.create({
            data: {
                artistId: artist.id,
                customerId: data.user.id,
                rating: data.rating,
                comment: data.text,
                createdAt: new Date(Date.now() - Math.random() * 1000000000) // Random past date
            }
        });
    }

    // 4. Update Profile Views
    await prisma.artist.update({
        where: { id: artist.id },
        data: { profileViews: { increment: 153 } }
    });


    // 5. Create Achievements (Global)
    const achievements = await Promise.all([
        prisma.achievement.upsert({
            where: { name: 'Rising Star' },
            update: {},
            create: {
                name: 'Rising Star',
                description: 'Complete your first 10 bookings',
                icon: '🚀',
                category: 'MILESTONE',
                criteriaType: 'BOOKINGS',
                criteriaThreshold: 10
            }
        }),
        prisma.achievement.upsert({
            where: { name: 'Top Rated' },
            update: {},
            create: {
                name: 'Top Rated',
                description: 'Maintain a 5-star rating for a month',
                icon: '⭐',
                category: 'REPUTATION',
                criteriaType: 'REVIEWS',
                criteriaThreshold: 5
            }
        }),
        prisma.achievement.upsert({
            where: { name: 'Portfolio Master' },
            update: {},
            create: {
                name: 'Portfolio Master',
                description: 'Upload 10+ items to your portfolio',
                icon: '🎨',
                category: 'ENGAGEMENT',
                criteriaType: 'POINTS',
                criteriaThreshold: 100
            }
        })
    ]);

    // 6. Give User some points and completion
    await prisma.user.update({
        where: { id: artistUserId },
        data: { loyaltyPointsBalance: 550, customerTier: 'SILVER' }
    });

    // Mark 'Rising Star' as completed for demo
    await prisma.userAchievement.upsert({
        where: { userId_achievementId: { userId: artistUserId, achievementId: achievements[0].id } },
        update: {},
        create: {
            userId: artistUserId,
            achievementId: achievements[0].id,
            isCompleted: true,
            progress: 100,
            unlockedAt: new Date()
        }
    });

    // 7. Create Marketplace Items
    await prisma.marketplaceItem.createMany({
        data: [
            {
                name: 'Profile Boost (24h)',
                description: 'Get featured on the homepage for 24 hours',
                pointsCost: 200,
                cashValue: 500,
                itemType: 'BOOST',
                itemDetails: '{}'
            },
            {
                name: 'Commission Waiver',
                description: '0% commission on your next booking',
                pointsCost: 1000,
                cashValue: 2000,
                itemType: 'DISCOUNT',
                itemDetails: '{}'
            },
            {
                name: 'Premium Badge',
                description: 'Display a verified badge on your profile',
                pointsCost: 5000,
                cashValue: 0,
                itemType: 'BADGE',
                itemDetails: '{}'
            }
        ]
    });

    return NextResponse.json({ success: true, message: 'Mock data created!' });

  } catch (error) {
    console.error('Error seeding data:', error);
    return NextResponse.json({ error: 'Failed to seed data', details: String(error) }, { status: 500 });
  }
}
