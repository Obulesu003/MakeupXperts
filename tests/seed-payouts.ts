import { prisma } from '../src/lib/prisma';

async function seedPayouts() {
  console.log('🌱 Seeding test payout data...');

  // Get artists
  const artists = await prisma.artist.findMany({
    take: 3,
    include: { bankDetails: true }
  });

  if (artists.length === 0) {
    console.log('No artists found. Please run the main seed first.');
    return;
  }

  // Add bank details if missing
  for (const artist of artists) {
    if (!artist.bankDetails) {
      await prisma.artistBankDetails.create({
        data: {
          artistId: artist.id,
          accountHolderName: artist.fullName,
          accountNumber: '1234567890' + Math.floor(Math.random() * 100),
          bankName: ['HDFC Bank', 'ICICI Bank', 'SBI'][Math.floor(Math.random() * 3)],
          ifscCode: 'HDFC0001234',
          branchName: 'Koramangala Branch',
          upiId: artist.fullName.toLowerCase().replace(/\s/g, '') + '@upi'
        }
      });
      console.log(`✓ Added bank details for ${artist.fullName}`);
    }
  }

  // Create completed bookings for earnings
  for (const artist of artists) {
    const existingBookings = await prisma.booking.count({
      where: { artistId: artist.id, status: 'COMPLETED' }
    });

    if (existingBookings === 0) {
      // Find a customer
      const customer = await prisma.user.findFirst({
        where: { role: 'CUSTOMER' }
      });

      if (customer) {
        // Create 3 completed bookings per artist
        for (let i = 0; i < 3; i++) {
          const amount = [5000, 8000, 12000, 15000][Math.floor(Math.random() * 4)];
          await prisma.booking.create({
            data: {
              artistId: artist.id,
              customerId: customer.id,
              serviceType: ['Bridal Makeup', 'Party Makeup', 'HD Makeup'][i],
              eventDate: new Date(Date.now() - (i + 1) * 7 * 24 * 60 * 60 * 1000), // Past dates
              eventAddress: '123 Test Address, Bangalore',
              amount: amount,
              commission: amount * 0.2,
              artistEarning: amount * 0.8,
              status: 'COMPLETED',
              paymentStatus: 'PAID'
            }
          });
        }
        console.log(`✓ Created 3 completed bookings for ${artist.fullName}`);
      }
    }
  }

  // Create payout requests
  const payoutAmounts = [4000, 6400, 9600]; // 80% of 5000, 8000, 12000

  for (let i = 0; i < artists.length; i++) {
    const artist = artists[i];
    
    // Check if payout already exists
    const existing = await prisma.payout.findFirst({
      where: { artistId: artist.id }
    });

    if (!existing) {
      await prisma.payout.create({
        data: {
          artistId: artist.id,
          amount: payoutAmounts[i],
          status: i === 0 ? 'PENDING' : 'PROCESSING', // Mix of statuses
          notes: `Test payout request #${i + 1}`
        }
      });
      console.log(`✓ Created payout request for ${artist.fullName}: ₹${payoutAmounts[i]}`);
    }
  }

  console.log('✅ Payout test data seeded successfully!');
  console.log('\nTest amounts for bank statement import:');
  payoutAmounts.forEach((amount, i) => {
    console.log(`  ${amount}, UTR${100000 + i}, Payment to Artist ${i + 1}`);
  });
}

seedPayouts()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
