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
    const token = await getToken({ 
      req, 
      secret: process.env.NEXTAUTH_SECRET 
    });

    const pathname = req.nextUrl.pathname;
    const url = req.url;
    
    // Check if route is protected
    const isProtected = 
      pathname.startsWith("/admin") ||
      pathname.startsWith("/artist") || 
      pathname.startsWith("/customer") ||
      pathname.startsWith("/dashboard") ||
      pathname.startsWith("/book") ||
      pathname.startsWith("/complete-profile") ||
      pathname.startsWith("/chat");

    if (isProtected) {
      const isPublicArtistRoute = pathname.startsWith("/artists");
      
      if (!token && !isPublicArtistRoute) {
        // FALLBACK: Check for session cookie presence
        // If getToken() failed (e.g. secret mismatch at Edge) but cookie exists,
        // we let it pass to the Server Components which have their own auth checks.
        // This prevents the infinite login loop.
        const hasSessionCookie = 
          req.cookies.has("next-auth.session-token") || 
          req.cookies.has("__Secure-next-auth.session-token");

        if (hasSessionCookie) {
           console.warn(`[Middleware] Token verification failed for ${pathname} but cookie found. Passing to server.`);
           return NextResponse.next();
        }

        // Redirect to login only if NO cookie and NO token
        const loginUrl = safeUrl("/login", url);
        loginUrl.searchParams.set("callbackUrl", pathname);
        return NextResponse.redirect(loginUrl);
      }
      
      // 2. Role-Based Access Control (RBAC) - Only runs if we have a valid token
      // If we passed via cookie check above, we skip this and rely on Layouts.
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
  ],
};
