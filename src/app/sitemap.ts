import { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL || "https://makeupkxperts.com";

  // Static Routes
  const routes = [
    "",
    "/artists",
    "/login",
    "/signup",
    "/about", // Assuming exists or will exist
    "/contact",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  // Dynamic Artist Routes
  let artistRoutes: any[] = [];
  try {
    const artists = await prisma.artist.findMany({
      where: { status: "APPROVED" },
      select: { id: true, updatedAt: true },
    });

    artistRoutes = artists.map((artist) => ({
      url: `${baseUrl}/artists/${artist.id}`,
      lastModified: artist.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));
  } catch (error) {
    console.warn("Failed to fetch artists for sitemap:", error);
    // Continue with static routes only
  }

  return [...routes, ...artistRoutes];
}
