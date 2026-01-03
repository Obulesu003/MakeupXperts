import { prisma } from '@/lib/prisma';
import HomeClient from '@/components/home/HomeClient';

export default async function Home() {
  // Fetch featured artists (or just latest approved ones if no featured flag usage yet)
  const featuredArtists = await prisma.artist.findMany({
    where: { 
      status: 'APPROVED',
      // You can add 'featured: true' here to show only featured artists
    },
    take: 4,
    orderBy: { experience: 'desc' }, // Show most experienced first as a proxy for "Featured"
    select: {
        id: true,
        fullName: true,
        city: true,
        profilePicture: true,
        expertise: true
    }
  });

  return <HomeClient featuredArtists={featuredArtists} />;
}
