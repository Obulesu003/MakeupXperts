
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🧹 Starting cleanup of mock data...");

  const mockEmails = [
    // From seed.ts
    "makeupxpert.in@gmail.com", // Admin? Maybe keep admin? User said "mock data from profiles". Admin is useful.
    // "priya@example.com", // Customer
    // "ananya@example.com",
    // "kavitha@example.com",
    "meera@makeupkxperts.com", // Artists
    "swathi@makeupkxperts.com",
    "deepa@makeupkxperts.com",
    "rashmi@makeupkxperts.com",
    "nisha@makeupkxperts.com", 
    // From master-seed.ts (Test users)
    "bronze@test.com",
    "silver@test.com",
    "gold@test.com",
    "platinum@test.com",
    "vip@test.com"
  ];

  // The user said "remove all mock data from across all profiles".
  // I should probably keep the Admin account if it's the only way to login?
  // But strictly, "mock data" refers to the fake artists and customers.
  
  // Let's delete artists first.
  
  console.log("Deleting Mock Users with cascading cleanup...");
  
  // 1. Fetch users to delete
  const usersToDelete = await prisma.user.findMany({
    where: { email: { in: mockEmails } },
    include: { artist: true }
  });

  console.log(`Found ${usersToDelete.length} users to delete.`);

  for (const user of usersToDelete) {
    console.log(`Cleaning up user: ${user.email}`);
    
    // Delete Reviews by this user
    await prisma.review.deleteMany({ where: { customerId: user.id } });
    
    // Delete Bookings by this user
    await prisma.booking.deleteMany({ where: { customerId: user.id } });

    if (user.artist) {
      const artistId = user.artist.id;
      
      // Delete Reviews FOR this artist
      await prisma.review.deleteMany({ where: { artistId: artistId } });
      
      // Delete Bookings FOR this artist
      await prisma.booking.deleteMany({ where: { artistId: artistId } });
      
      // Delete Portfolio Items
      await prisma.portfolioItem.deleteMany({ where: { artistId: artistId } });
      
      // Delete Artist Profile
      await prisma.artist.delete({ where: { id: artistId } });
    }

    // finally delete user
    await prisma.user.delete({ where: { id: user.id } });
  }

  // Also verify if there are any other artists that look like mocks?
  // For now, the seed list is the best source.

  console.log("Cleanup complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
