import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('📊 Seeding Analytics Data...');

  // 1. Get the main artist (Meera)
  const artist = await prisma.artist.findFirst({
    where: { user: { email: 'meera@makeupkxperts.com' } },
    include: { user: true }
  });

  if (!artist) {
    console.error('❌ Main artist (Meera) not found. Run "npx prisma db seed" first.');
    return;
  }
  console.log(`✅ Found artist: ${artist.user.name}`);

  // 2. Get some customers
  const customers = await prisma.user.findMany({
    where: { role: 'CUSTOMER' }
  });

  if (customers.length === 0) {
    console.error('❌ No customers found.');
    return;
  }

  // 3. Generate Bookings over last 6 months
  const services = ['Bridal Package', 'Party Makeup', 'Engagement Look', 'Reception Look'];
  const statuses = ['COMPLETED', 'COMPLETED', 'COMPLETED', 'CONFIRMED', 'CANCELLED']; // Weighted towards completed
  const now = new Date();
  
  const bookingsToCreate = [];

  for (let i = 0; i < 60; i++) {
    // Random date within last 6 months
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 180));
    
    // Random Customer (some repeat)
    const customer = customers[Math.floor(Math.random() * customers.length)];
    
    // Random Service
    const service = services[Math.floor(Math.random() * services.length)];
    
    // Random Amount
    let amount = 0;
    if (service.includes('Bridal')) amount = 25000 + Math.floor(Math.random() * 10000);
    else if (service.includes('Party')) amount = 5000 + Math.floor(Math.random() * 3000);
    else amount = 15000 + Math.floor(Math.random() * 5000);

    // Status logic
    let status = statuses[Math.floor(Math.random() * statuses.length)];
    // If date is in future, it can't be completed
    if (date > now) {
        status = 'CONFIRMED';
    }

    bookingsToCreate.push({
      artistId: artist.id,
      customerId: customer.id,
      serviceType: service,
      eventDate: date,
      eventAddress: 'Mock Address, Bangalore',
      amount: amount,
      commission: amount * 0.2,
      artistEarning: amount * 0.8,
      status: status,
      paymentStatus: status === 'COMPLETED' ? 'PAID' : 'UNPAID',
      createdAt: date // Set creation date same as event for simplicity in trend chart
    });
  }

  // Batch insert
  // Note: createMany is not supported for relation fields easily in all providers, but in standard Prisma it is if avoiding deep nested writes.
  // Actually, we need to create one by one or use createMany if schema allows. Booking has relations.
  // createMany is supported in SQLite/Postgres for simple fields. Relation scalar IDs (artistId, customerId) are fine.
  
  await prisma.booking.createMany({
    data: bookingsToCreate
  });

  console.log(`✅ Successfully seeded ${bookingsToCreate.length} bookings for Analytics.`);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
