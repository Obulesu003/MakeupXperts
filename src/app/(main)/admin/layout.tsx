import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login?callbackUrl=/admin");
  }

  if (session.user.role !== "ADMIN") {
    // Redirect non-admins to their appropriate dashboard
    if (session.user.role === "ARTIST") redirect("/dashboard");
    if (session.user.role === "CUSTOMER") redirect("/customer/dashboard");
    redirect("/");
  }

  return <>{children}</>;
}
