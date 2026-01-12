
import { prisma } from "@/lib/prisma";

async function checkArtistProfile() {
  const email = "test.caase001@gmail.com";
  const user = await prisma.user.findUnique({
    where: { email },
    include: { artistProfile: true }
  });
  
  if (!user) {
    console.log("User not found");
    return;
  }

  console.log("User Role:", user.role);
  console.log("Artist Profile:", user.artistProfile ? "EXISTS" : "MISSING");
  
  if (user.artistProfile) {
      console.log("Artist ID:", user.artistProfile.id);
  }
}

checkArtistProfile()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
