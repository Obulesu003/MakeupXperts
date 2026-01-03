/**
 * DATABASE SEED SCRIPT FOR E2E TESTING
 * 
 * Run with: npx ts-node tests/seed-test-data.ts
 * Or add to package.json: "test:seed": "npx ts-node tests/seed-test-data.ts"
 * 
 * Creates test users for E2E tests:
 * - Customer: testcustomer@example.com / Test@123456
 * - Artist: testartist@example.com / Test@123456
 * - Admin: admin@makeupkxperts.com / Admin@123456
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function seed() {
  console.log('🌱 Seeding test data...\n');

  // Hash passwords
  const customerPassword = await bcrypt.hash('Test@123456', 10);
  const artistPassword = await bcrypt.hash('Test@123456', 10);
  const adminPassword = await bcrypt.hash('Admin@123456', 10);

  // 1. Create Test Customer
  const customer = await prisma.user.upsert({
    where: { email: 'testcustomer@example.com' },
    update: {},
    create: {
      email: 'testcustomer@example.com',
      password: customerPassword,
      name: 'Test Customer',
      role: 'CUSTOMER',
      phone: '9876543210',
    },
  });
  console.log('✅ Created Customer:', customer.email);

  // 2. Create Test Artist
  const artistUser = await prisma.user.upsert({
    where: { email: 'testartist@example.com' },
    update: {},
    create: {
      email: 'testartist@example.com',
      password: artistPassword,
      name: 'Test Artist',
      role: 'ARTIST',
      phone: '9876543211',
    },
  });

  // Create Artist profile
  const artist = await prisma.artist.upsert({
    where: { userId: artistUser.id },
    update: {},
    create: {
      userId: artistUser.id,
      fullName: 'Test Artist',
      phone: '9876543211',
      address: '123 Test Street',
      city: 'Bangalore',
      experience: 5,
      expertise: 'BOTH',
      status: 'APPROVED', // Important: Must be approved for tests
      featured: false,
      bridalPackage: 25000,
      partyPackage: 5000,
      bio: 'Professional makeup artist with 5 years of experience.',
    },
  });
  console.log('✅ Created Artist:', artistUser.email, '(ID:', artist.id, ')');

  // 3. Create Admin User
  const admin = await prisma.user.upsert({
    where: { email: 'admin@makeupkxperts.com' },
    update: {},
    create: {
      email: 'admin@makeupkxperts.com',
      password: adminPassword,
      name: 'Platform Admin',
      role: 'ADMIN',
      phone: '9999999999',
    },
  });
  console.log('✅ Created Admin:', admin.email);

  // 4. Create a sample promo code for testing
  const promo = await prisma.promoCode.upsert({
    where: { code: 'TESTPROMO20' },
    update: {},
    create: {
      code: 'TESTPROMO20',
      description: 'Test promo code - 20% off',
      discountType: 'PERCENTAGE',
      discountValue: 20,
      isActive: true,
    },
  });
  console.log('✅ Created Promo Code:', promo.code);

  console.log('\n🎉 Test data seeding complete!\n');
  console.log('Test Credentials:');
  console.log('─────────────────────────────────────');
  console.log('Customer: testcustomer@example.com / Test@123456');
  console.log('Artist:   testartist@example.com / Test@123456');
  console.log('Admin:    admin@makeupkxperts.com / Admin@123456');
  console.log('─────────────────────────────────────\n');
}

seed()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
