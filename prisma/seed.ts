import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database with mock data...\n');

  // Clear existing data
  await prisma.review.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.portfolioItem.deleteMany();
  await prisma.artist.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash('password123', 10);
  
  // Create Specific Admin User
  const adminPassword = await bcrypt.hash('@ccesseR831', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'makeupxpert.in@gmail.com' },
    update: {
      password: adminPassword,
      role: 'ADMIN', // Ensure role is ADMIN
      name: 'Super Admin',
    },
    create: {
      email: 'makeupxpert.in@gmail.com',
      password: adminPassword,
      name: 'Super Admin',
      phone: '+910000000000',
      role: 'ADMIN',
    },
  });
  console.log('✅ Created/Updated Admin:', admin.email);

  // Create Customer Users
  const customers = await Promise.all([
    prisma.user.create({
      data: {
        email: 'priya@example.com',
        password: hashedPassword,
        name: 'Priya Sharma',
        phone: '+919876543211',
        role: 'CUSTOMER',
        customerTier: 'GOLD',
        reputationScore: 95,
        totalBookings: 8,
        totalSpent: 45000,
      },
    }),
    prisma.user.create({
      data: {
        email: 'ananya@example.com',
        password: hashedPassword,
        name: 'Ananya Reddy',
        phone: '+919876543212',
        role: 'CUSTOMER',
        customerTier: 'SILVER',
        reputationScore: 88,
        totalBookings: 4,
        totalSpent: 22000,
      },
    }),
    prisma.user.create({
      data: {
        email: 'kavitha@example.com',
        password: hashedPassword,
        name: 'Kavitha Nair',
        phone: '+919876543213',
        role: 'CUSTOMER',
        customerTier: 'BRONZE',
        reputationScore: 100,
        totalBookings: 2,
        totalSpent: 8000,
      },
    }),
  ]);
  console.log(`✅ Created ${customers.length} Customers`);

  // Create Artist Users with Profiles
  const artistsData = [
    {
      user: {
        email: 'meera@makeupkxperts.com',
        name: 'Meera Kapoor',
        phone: '+919876543220',
      },
      profile: {
        fullName: 'Meera Kapoor',
        phone: '+919876543220',
        address: 'BTM Layout',
        city: 'Bangalore',
        experience: 8,
        expertise: 'BOTH',
        bridalPackage: 25000,
        bridalAirbrush: 35000,
        bridalHD: 30000,
        partyPackage: 5000,
        partyAirbrush: 8000,
        partyHD: 6500,
        guestMakeup: 3500,
        bridalMehndi: 15000,
        bio: 'Celebrity makeup artist with 8+ years of experience. Specialized in bridal and fashion makeup. Trained at Lakme Academy.',
        status: 'APPROVED',
        featured: true,
        brandsUsed: 'MAC, Bobbi Brown, Charlotte Tilbury, Huda Beauty',
        certifiedBy: 'Lakme Academy',
        profileViews: 1250,
        inquiryCount: 89,
      },
    },
    {
      user: {
        email: 'swathi@makeupkxperts.com',
        name: 'Swathi Rao',
        phone: '+919876543221',
      },
      profile: {
        fullName: 'Swathi Rao',
        phone: '+919876543221',
        address: 'Koramangala',
        city: 'Bangalore',
        experience: 5,
        expertise: 'HD',
        bridalPackage: 18000,
        bridalHD: 22000,
        partyPackage: 4000,
        partyHD: 5500,
        guestMakeup: 2500,
        bio: 'Passionate about creating natural, glowing looks. Expert in HD and natural makeup techniques.',
        status: 'APPROVED',
        featured: true,
        brandsUsed: 'NYX, Maybelline, MAC, Urban Decay',
        certifiedBy: 'Delhi School of Makeup',
        profileViews: 890,
        inquiryCount: 56,
      },
    },
    {
      user: {
        email: 'deepa@makeupkxperts.com',
        name: 'Deepa Murthy',
        phone: '+919876543222',
      },
      profile: {
        fullName: 'Deepa Murthy',
        phone: '+919876543222',
        address: 'Indiranagar',
        city: 'Bangalore',
        experience: 12,
        expertise: 'AIRBRUSH',
        bridalPackage: 35000,
        bridalAirbrush: 45000,
        partyPackage: 7000,
        partyAirbrush: 10000,
        guestMakeup: 4500,
        bridalMehndi: 20000,
        bio: 'Award-winning bridal makeup artist with clients across South India. Specialized in airbrush and long-lasting bridal looks.',
        status: 'APPROVED',
        featured: true,
        brandsUsed: 'Temptu, MAC, NARS, Pat McGrath',
        certifiedBy: 'International Beauty Academy',
        profileViews: 2100,
        inquiryCount: 145,
      },
    },
    {
      user: {
        email: 'rashmi@makeupkxperts.com',
        name: 'Rashmi Hegde',
        phone: '+919876543223',
      },
      profile: {
        fullName: 'Rashmi Hegde',
        phone: '+919876543223',
        address: 'Whitefield',
        city: 'Bangalore',
        experience: 3,
        expertise: 'HD',
        bridalPackage: 12000,
        bridalHD: 15000,
        partyPackage: 3000,
        partyHD: 4000,
        guestMakeup: 2000,
        bio: 'Young and creative artist offering affordable yet stunning looks. Perfect for parties and small events.',
        status: 'APPROVED',
        featured: false,
        brandsUsed: 'Maybelline, Lakme, Colorbar, MAC',
        profileViews: 450,
        inquiryCount: 28,
      },
    },
    {
      user: {
        email: 'nisha@makeupkxperts.com',
        name: 'Nisha Kulkarni',
        phone: '+919876543224',
      },
      profile: {
        fullName: 'Nisha Kulkarni',
        phone: '+919876543224',
        address: 'HSR Layout',
        city: 'Bangalore',
        experience: 6,
        expertise: 'BOTH',
        bridalPackage: 20000,
        bridalAirbrush: 28000,
        bridalHD: 24000,
        partyPackage: 4500,
        partyAirbrush: 7000,
        partyHD: 5500,
        guestMakeup: 3000,
        bio: 'Specialized in South Indian bridal looks and traditional makeup. Expert in saree draping and hairstyling.',
        status: 'APPROVED',
        featured: false,
        brandsUsed: 'MAC, Kryolan, Lakme, Forest Essentials',
        certifiedBy: 'Kryolan Pro Artist',
        profileViews: 720,
        inquiryCount: 42,
      },
    },
  ];

  const artists = [];
  for (const data of artistsData) {
    const user = await prisma.user.create({
      data: {
        email: data.user.email,
        password: hashedPassword,
        name: data.user.name,
        phone: data.user.phone,
        role: 'ARTIST',
      },
    });

    const artist = await prisma.artist.create({
      data: {
        userId: user.id,
        ...data.profile,
      },
    });

    // Add portfolio items
    await prisma.portfolioItem.createMany({
      data: [
        {
          artistId: artist.id,
          type: 'IMAGE',
          url: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=600',
          title: 'Bridal Look',
          category: 'BRIDAL',
          featured: true,
        },
        {
          artistId: artist.id,
          type: 'IMAGE',
          url: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600',
          title: 'Party Makeup',
          category: 'PARTY',
        },
        {
          artistId: artist.id,
          type: 'IMAGE',
          url: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=600',
          title: 'Editorial Shot',
          category: 'EDITORIAL',
        },
      ],
    });

    artists.push({ user, artist });
  }
  console.log(`✅ Created ${artists.length} Artists with portfolios`);

  // Create some bookings
  const bookings = await Promise.all([
    prisma.booking.create({
      data: {
        artistId: artists[0].artist.id,
        customerId: customers[0].id,
        serviceType: 'Bridal Airbrush Makeup',
        eventDate: new Date('2026-02-14'),
        eventAddress: '123 Wedding Hall, Jayanagar, Bangalore',
        amount: 35000,
        commission: 7000,
        artistEarning: 28000,
        status: 'CONFIRMED',
        paymentStatus: 'PAID',
      },
    }),
    prisma.booking.create({
      data: {
        artistId: artists[1].artist.id,
        customerId: customers[1].id,
        serviceType: 'Party HD Makeup',
        eventDate: new Date('2026-01-20'),
        eventAddress: '456 Party Venue, Koramangala, Bangalore',
        amount: 5500,
        commission: 1100,
        artistEarning: 4400,
        status: 'PENDING',
        paymentStatus: 'UNPAID',
      },
    }),
    prisma.booking.create({
      data: {
        artistId: artists[2].artist.id,
        customerId: customers[0].id,
        serviceType: 'Bridal Package',
        eventDate: new Date('2025-12-15'),
        eventAddress: '789 Grand Hotel, MG Road, Bangalore',
        amount: 45000,
        commission: 9000,
        artistEarning: 36000,
        status: 'COMPLETED',
        paymentStatus: 'PAID',
      },
    }),
  ]);
  console.log(`✅ Created ${bookings.length} Bookings`);

  // Create some reviews
  await prisma.review.create({
    data: {
      artistId: artists[2].artist.id,
      customerId: customers[0].id,
      bookingId: bookings[2].id,
      rating: 5,
      comment: 'Absolutely amazing work! Deepa made me look stunning on my wedding day. Highly recommend!',
      isVerified: true,
      helpfulCount: 12,
    },
  });
  console.log('✅ Created Reviews');

  console.log('\n🎉 Seed completed successfully!');
  console.log('\n📋 Login Credentials (password for all: password123):');
  console.log('   Admin:    admin@makeupkxperts.com');
  console.log('   Customer: priya@example.com');
  console.log('   Artist:   meera@makeupkxperts.com');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
