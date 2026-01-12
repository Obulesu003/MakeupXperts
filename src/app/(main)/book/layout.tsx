import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function BookLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login?callbackUrl=/book");
  }

  if (session.user.role !== "CUSTOMER") {
     // Booking usually for customers only? Or maybe artists can book? 
     // For now enforcing CUSTOMER as per typical flow, but admins might need access.
     // Safer to just ensure they are logged in.
     // Actually, if an Artist tries to book, maybe they should be redirected?
     // Let's stick to simple auth check for now to avoid breaking valid flows.
  }

  return <>{children}</>;
}
