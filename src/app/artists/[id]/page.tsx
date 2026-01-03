import { prisma } from '@/lib/prisma';
import { Metadata } from 'next';
import ArtistProfileClient from './ArtistProfileClient';
import { formatExpertise } from '@/lib/formatters';

interface PageProps {
  params: { id: string };
}

// Generate dynamic metadata for SEO
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const artist = await prisma.artist.findUnique({
    where: { id: params.id },
    select: { fullName: true, bio: true, profilePicture: true, city: true, expertise: true }
  });

  if (!artist) {
    return {
      title: 'Artist Not Found | Makeup K Xperts'
    };
  }



// ...

  const title = `${artist.fullName} - ${formatExpertise(artist.expertise)} Artist in ${artist.city}`;
  const description = artist.bio 
    ? artist.bio.substring(0, 160) + '...'
    : `Book ${artist.fullName} for your special occasion. Expert in ${formatExpertise(artist.expertise)} based in ${artist.city}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: artist.profilePicture ? [artist.profilePicture] : [],
    }
  };
}

export default function ArtistProfilePage({ params }: PageProps) {
  // We can just pass the ID to the client component
  // The client component will fetch the full details via API as before (which handles stats aggregation etc.)
  // OR we could fetch here and pass down. For now, to minimize refactor risk of logic, let's keep the client component's fetch
  // but we can potentially hydrate it with initial data if we wanted.
  
  return <ArtistProfileClient id={params.id} />;
}
