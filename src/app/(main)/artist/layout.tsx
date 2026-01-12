import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ArtistLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
     redirect("/login");
  }
  
  if (session.user.role !== "ARTIST" && session.user.role !== "ADMIN") { 
      // Admins might need to see artist pages? Logic wise usually yes.
      // If purely for artist editing own profile, maybe restrictive.
      // Keeping it loose for now: Auth required.
  }

  return <>{children}</>;
}
