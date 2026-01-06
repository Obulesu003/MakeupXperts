/**
 * Admin Account Reset Script
 * 
 * This script resets or creates an admin account.
 * Password should be provided via environment variable for security.
 * 
 * Usage:
 *   ADMIN_PASSWORD=YourSecurePassword123! npx ts-node scripts/reset-admin.ts
 */

const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

// SECURITY: Never log DATABASE_URL or passwords
const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL || 'admin@makeupkxperts.com';
  const password = process.env.ADMIN_PASSWORD;
  
  if (!password) {
    console.error('ERROR: ADMIN_PASSWORD environment variable is required');
    console.error('Usage: ADMIN_PASSWORD=YourSecurePassword123! npx ts-node scripts/reset-admin.ts');
    process.exit(1);
  }

  // Validate password strength
  if (password.length < 12) {
    console.error('ERROR: Password must be at least 12 characters');
    process.exit(1);
  }

  console.log(`Hashing password...`);
  const hashedPassword = await bcrypt.hash(password, 12); // Use cost factor 12

  const existingUser = await prisma.user.findUnique({ where: { email } });

  if (existingUser) {
    console.log(`User ${email} found. Updating...`);
    await prisma.user.update({
      where: { email },
      data: { 
        password: hashedPassword,
        lockedUntil: null, 
        failedLoginAttempts: 0,
        role: 'ADMIN',
        isProfileComplete: true
      }
    });
    console.log('Admin password updated successfully.');
  } else {
    console.log(`User ${email} not found. Creating new Admin user...`);
    await prisma.user.create({
      data: {
        email,
        name: 'Admin User',
        password: hashedPassword,
        role: 'ADMIN',
        isProfileComplete: true,
        authProvider: 'credentials',
      }
    });
    console.log('Admin user created successfully.');
  }
  
  console.log('Done. Please log in with the password you provided.');
}

main()
  .catch(e => {
    console.error('Script failed:', e.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
