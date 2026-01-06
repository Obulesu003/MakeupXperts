
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('password123', 10);

  // Create Demo Customer
  try {
    const customer = await prisma.user.upsert({
      where: { email: 'customer@demo.com' },
      update: {},
      create: {
        email: 'customer@demo.com',
        password,
        name: 'Demo Customer',
        role: 'CUSTOMER',
        phone: '9876543210',
        customerTier: 'GOLD',
        reputationScore: 95,
        loyaltyPointsBalance: 500
      },
    });
    console.log('Created Demo Customer:', customer.email);
  } catch (e) {
    console.error('Error creating customer:', e);
  }

  // Create Demo Artist
  try {
    const artistUser = await prisma.user.upsert({
      where: { email: 'artist@demo.com' },
      update: {},
      create: {
        email: 'artist@demo.com',
        password,
        name: 'Demo Artist',
        role: 'ARTIST',
        phone: '9876543211',
      },
    });

    const artist = await prisma.artist.upsert({
      where: { userId: artistUser.id },
      update: {},
      create: {
        userId: artistUser.id,
        fullName: 'Demo Artist',
        phone: '9876543211',
        city: 'Mumbai',
        address: '123 Art Street',
        experience: 5,
        expertise: 'BOTH',
        status: 'APPROVED',
        bridalPackage: 15000,
        partyPackage: 5000,
        brandsUsed: JSON.stringify(['MAC', 'Huda Beauty']), 
        socialLinks: JSON.stringify({ instagram: 'demoartist' })
      }
    });
    console.log('Created Demo Artist:', artistUser.email);
  } catch (e) {
    console.error('Error creating artist:', e);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
