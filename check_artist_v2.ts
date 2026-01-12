
import { prisma } from "@/lib/prisma";

async function checkArtist() {
  const email = "test.caase001@gmail.com";
  const user = await prisma.user.findUnique({
    where: { email },
    include: { artist: true } // Correct relation name is 'artist'
  });
  
  if (!user) {
    console.log("User not found");
    return;
  }

  console.log("User Role:", user.role);
  console.log("Artist Profile:", user.artist ? "EXISTS" : "MISSING");
  
  if (user.artist) {
    console.log("Artist ID:", user.artist.id);
  } else {
    console.log("Need to create artist profile for user ID:", user.id);
  }
}

checkArtist()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
