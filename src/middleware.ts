import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

// Helper for safe URL construction
function safeUrl(path: string, base: string) {
  try {
    return new URL(path, base);
  } catch (error) {
    console.error(`[Middleware] Invalid URL construction: path=${path}, base=${base}`);
    // Fallback to a safe absolute URL if possible, or just the base
    return new URL("/", base);
  }
}

export default withAuth(
  function middleware(req) {
    try {
      const token = req.nextauth.token;
      const pathname = req.nextUrl.pathname;
      const role = token?.role;
      const url = req.url;

      // Debugging logs (will appear in Vercel logs)
      // console.log(`[Middleware] Processing ${pathname} for role ${role}`);

      // 1. Admin Routes
      if (pathname.startsWith("/admin")) {
        if (role !== "ADMIN") {
          // Redirect non-admins to their appropriate dashboard
          if (role === "ARTIST") return NextResponse.redirect(safeUrl("/dashboard", url));
          if (role === "CUSTOMER") return NextResponse.redirect(safeUrl("/customer/dashboard", url));
          return NextResponse.redirect(safeUrl("/", url));
        }
      }

      // 2. Artist Routes (including /dashboard which is the artist dashboard)
      // EXCLUDE public /artists route explicitly
      if ((pathname.startsWith("/artist") && !pathname.startsWith("/artists")) || pathname.startsWith("/dashboard")) {
        if (role !== "ARTIST") {
          if (role === "ADMIN") return NextResponse.redirect(safeUrl("/admin", url));
          if (role === "CUSTOMER") return NextResponse.redirect(safeUrl("/customer/dashboard", url));
          return NextResponse.redirect(safeUrl("/", url));
        }
      }

      // 3. Customer Routes
      if (pathname.startsWith("/customer") || pathname.startsWith("/book")) {
        if (role !== "CUSTOMER") {
          if (role === "ADMIN") return NextResponse.redirect(safeUrl("/admin", url));
          if (role === "ARTIST") return NextResponse.redirect(safeUrl("/dashboard", url));
          return NextResponse.redirect(safeUrl("/", url));
        }
      }

      // 4. Onboarding / Shared Protected Routes
      if (pathname.startsWith("/complete-profile")) {
         // Allow any authenticated user
         if (!token) return NextResponse.redirect(safeUrl("/login", url));
      }

      return NextResponse.next();
    } catch (error) {
      console.error("[Middleware] Unexpected error:", error);
      // Fail open or redirect to error page? 
      // Better to return 500 or redirect to home to prevent infinite error loops
      return NextResponse.next();
    }
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  matcher: [
    "/admin/:path*",
    "/artist/:path*",
    "/customer/:path*",
    "/dashboard/:path*",
    "/book/:path*",
    "/complete-profile/:path*",
    "/chat/:path*",
  ],
};
