import { prisma } from "@/lib/prisma";
import { Metadata } from "next";
import ArtistProfileClient from "./ArtistProfileClient";
import { formatExpertise } from "@/lib/formatters";

interface PageProps {
  params: Promise<{ id: string }>;
}

// Generate dynamic metadata for SEO
export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const params = await props.params;
  const artist = await prisma.artist.findUnique({
    where: { id: params.id },
    select: {
      fullName: true,
      bio: true,
      profilePicture: true,
      city: true,
      expertise: true,
    },
  });

  if (!artist) {
    return {
      title: "Artist Not Found | Makeup Xpert",
    };
  }

  const title = `${artist.fullName} - ${formatExpertise(artist.expertise)} Artist in ${artist.city} | Makeup Xpert`;
  const description = artist.bio
    ? artist.bio.substring(0, 155) + "..."
    : `Book ${artist.fullName} for your special occasion. Top-rated ${formatExpertise(artist.expertise)} artist based in ${artist.city}. Check prices, reviews, and availability now.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "profile",
      images: artist.profilePicture
        ? [
            {
              url: artist.profilePicture,
              width: 800,
              height: 600,
              alt: artist.fullName,
            },
          ]
        : [],
      siteName: "Makeup Xpert Marketplace",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: artist.profilePicture ? [artist.profilePicture] : [],
    },
  };
}

export default async function ArtistProfilePage(props: PageProps) {
  const params = await props.params;
  // We can just pass the ID to the client component
  // The client component will fetch the full details via API as before (which handles stats aggregation etc.)
  // OR we could fetch here and pass down. For now, to minimize refactor risk of logic, let's keep the client component's fetch
  // but we can potentially hydrate it with initial data if we wanted.

  return <ArtistProfileClient id={params.id} />;
}
