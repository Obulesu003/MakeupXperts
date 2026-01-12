import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login?callbackUrl=/customer/dashboard");
  }

  if (session.user.role !== "CUSTOMER") {
    // Redirect non-customers to their appropriate dashboard
    if (session.user.role === "ARTIST") redirect("/dashboard");
    if (session.user.role === "ADMIN") redirect("/admin");
    redirect("/");
  }

  return <>{children}</>;
}
