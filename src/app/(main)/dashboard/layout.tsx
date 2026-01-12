import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login?callbackUrl=/dashboard");
  }

  if (session.user.role !== "ARTIST") {
    // Redirect non-artists to their appropriate dashboard
    if (session.user.role === "ADMIN") redirect("/admin");
    if (session.user.role === "CUSTOMER") redirect("/customer/dashboard");
    redirect("/");
  }

  return <>{children}</>;
}
