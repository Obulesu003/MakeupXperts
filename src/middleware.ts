import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Helper for safe URL construction
function safeUrl(path: string, base: string) {
  try {
    return new URL(path, base);
  } catch (error) {
    console.error(`[Middleware] Invalid URL construction: path=${path}, base=${base}`);
    return new URL("/", base); // Fallback to home
  }
}

export async function middleware(req: NextRequest) {
  try {
    // 1. Manually get the token.
    // This avoids the opaque 'withAuth' wrapper which might be crashing.
    // It requires NEXTAUTH_SECRET to be set in Vercel.
    const token = await getToken({ 
      req, 
      secret: process.env.NEXTAUTH_SECRET 
    });

    const pathname = req.nextUrl.pathname;
    const url = req.url;
    
    // Debug logging (check Vercel logs if 500 persists)
    // console.log(`[Middleware] Path: ${pathname}, Token found: ${!!token}`);

    // If no token exists, but we are in a protected route, we must redirect.
    // We define protected routes logic manually here.
    
    // Check if route is protected
    const isProtected = 
      pathname.startsWith("/admin") ||
      pathname.startsWith("/artist") || // includes /artists (public) - wait, logical check below handles this
      pathname.startsWith("/customer") ||
      pathname.startsWith("/dashboard") ||
      pathname.startsWith("/book") ||
      pathname.startsWith("/complete-profile") ||
      pathname.startsWith("/chat");

    if (isProtected) {
      // 1. Handle Unauthenticated Users on Protected Routes
      // EXCEPTION: /artists is public (starts with /artist)
      // EXCEPTION: /register/* are public (but they don't start with these prefixes usually, double check)
      
      const isPublicArtistRoute = pathname.startsWith("/artists");
      
      if (!token && !isPublicArtistRoute) {
        // Redirect to login
        const loginUrl = safeUrl("/login", url);
        loginUrl.searchParams.set("callbackUrl", pathname);
        return NextResponse.redirect(loginUrl);
      }
      
      // 2. Role-Based Access Control (RBAC)
      if (token) {
        const role = token.role;

        // Admin Routes
        if (pathname.startsWith("/admin")) {
          if (role !== "ADMIN") {
             if (role === "ARTIST") return NextResponse.redirect(safeUrl("/dashboard", url));
             if (role === "CUSTOMER") return NextResponse.redirect(safeUrl("/customer/dashboard", url));
             return NextResponse.redirect(safeUrl("/", url));
          }
        }

        // Artist Routes (excluding public /artists)
        if ((pathname.startsWith("/artist") && !pathname.startsWith("/artists")) || pathname.startsWith("/dashboard")) {
          if (role !== "ARTIST") {
            if (role === "ADMIN") return NextResponse.redirect(safeUrl("/admin", url));
            if (role === "CUSTOMER") return NextResponse.redirect(safeUrl("/customer/dashboard", url));
            return NextResponse.redirect(safeUrl("/", url));
          }
        }

        // Customer Routes
        if (pathname.startsWith("/customer") || pathname.startsWith("/book")) {
          if (role !== "CUSTOMER") {
            if (role === "ADMIN") return NextResponse.redirect(safeUrl("/admin", url));
            if (role === "ARTIST") return NextResponse.redirect(safeUrl("/dashboard", url));
            return NextResponse.redirect(safeUrl("/", url));
          }
        }
      }
    }

    return NextResponse.next();
  } catch (error) {
    console.error("[Middleware] Critical Error:", error);
    // In case of error, fail open (allow request) or redirect to home to prevent 500 page
    // return NextResponse.next();
    return NextResponse.redirect(safeUrl("/", req.url));
  }
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/artist/:path*",
    "/customer/:path*",
    "/dashboard/:path*",
    "/book/:path*",
    "/complete-profile/:path*",
    "/chat/:path*",
    // We match everything to ensure we catch these paths, 
    // but the logic inside filters what needs protection.
    // Ideally we keep matcher tight to reduce Edge invocations.
  ],
};
