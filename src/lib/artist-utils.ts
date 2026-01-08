import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { rateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

// Re-export getClientIp for convenience
export { getClientIp } from "@/lib/rate-limit";

// ============================================
// ARTIST AUTH & RATE LIMIT HELPER
// ============================================

export type ArtistAuthResult = {
  success: true;
  session: any;
  artistId: string;
  userId: string;
} | {
  success: false;
  response: NextResponse;
};

/**
 * Unified artist authentication and rate limiting
 * 
 * Features:
 * - Verifies session exists
 * - Verifies artist exists in database (not just JWT)
 * - Applies artist-specific rate limiting
 * - Returns proper 401/403/429 responses
 * 
 * Usage:
 * ```typescript
 * const auth = await verifyArtistAccess(request, "artist-read");
 * if (!auth.success) return auth.response;
 * // auth.session, auth.artistId, auth.userId available
 * ```
 */
export async function verifyArtistAccess(
  request: NextRequest,
  rateLimitKey: "artist-read" | "artist-write" | "artist-delete" | "artist-payout" | "artist-sensitive" = "artist-read"
): Promise<ArtistAuthResult> {
  // 1. Rate limit check
  const ip = getClientIp(request);
  const limit = await rateLimit(ip, rateLimitKey);
  
  if (!limit.allowed) {
    logger.warn("Artist rate limit exceeded", { 
      event: "rate_limit_exceeded",
      ip,
      endpoint: rateLimitKey 
    });
    return { 
      success: false, 
      response: rateLimitResponse(limit.retryAfter) 
    };
  }

  // 2. Session check
  const session = await getServerSession(authOptions);
  
  if (!session || !session.user) {
    return {
      success: false,
      response: NextResponse.json(
        { error: "Unauthorized - No session" },
        { status: 401 }
      ),
    };
  }

  // 3. Verify artist exists in database (not just JWT claim)
  const artist = await prisma.artist.findUnique({
    where: { userId: session.user.id },
    select: { id: true, userId: true, status: true },
  });

  if (!artist) {
    logger.warn("Non-artist attempted artist access", {
      event: "unauthorized_artist_access",
      userId: session.user.id,
      ip,
    });
    return {
      success: false,
      response: NextResponse.json(
        { error: "Forbidden - Artist access required" },
        { status: 403 }
      ),
    };
  }

  // 4. Check if artist is suspended or inactive
  if (artist.status === "SUSPENDED") {
    return {
      success: false,
      response: NextResponse.json(
        { error: "Your artist account has been suspended" },
        { status: 403 }
      ),
    };
  }

  return {
    success: true,
    session,
    artistId: artist.id,
    userId: session.user.id,
  };
}

// ============================================
// ARTIST AUDIT LOGGING HELPERS
// ============================================

export type ArtistAction = 
  | "profile_updated"
  | "bank_details_updated"
  | "availability_created"
  | "availability_deleted"
  | "payout_requested"
  | "emergency_payout_requested"
  | "complaint_submitted"
  | "service_added"
  | "service_updated"
  | "service_deleted"
  | "booking_accepted"
  | "booking_declined"
  | "booking_completed";

export interface ArtistAuditLogParams {
  action: ArtistAction;
  artistId: string;
  targetId?: string;
  targetType?: "booking" | "payout" | "service" | "availability" | "complaint" | "profile" | "bank";
  details?: Record<string, any>;
  ip?: string;
}

/**
 * Log artist action for audit trail
 */
export function auditArtistAction(params: ArtistAuditLogParams) {
  const { action, artistId, targetId, targetType, details, ip } = params;
  
  logger.info(`Artist action: ${action}`, {
    event: action,
    artistId,
    targetId,
    targetType,
    ...details,
    ip,
    timestamp: new Date().toISOString(),
  });
}

// ============================================
// PAGINATION HELPER (shared with admin)
// ============================================

export interface PaginationResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export function artistPaginationMeta(page: number, limit: number, total: number) {
  const totalPages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
}

// ============================================
// VALIDATION ERROR RESPONSE HELPER
// ============================================

export function artistValidationErrorResponse(error: any) {
  if (error.errors) {
    // Zod error
    const details = error.errors.map((e: any) => ({
      field: e.path.join("."),
      message: e.message,
    }));
    
    return NextResponse.json(
      {
        error: "Validation failed",
        details,
      },
      { status: 422 }
    );
  }
  
  return NextResponse.json(
    { error: "Invalid request data" },
    { status: 400 }
  );
}

// ============================================
// ID VALIDATION HELPER
// ============================================

const CUID_PATTERN = /^c[a-z0-9]{8,}$/i;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidArtistId(id: string | null | undefined): id is string {
  if (!id) return false;
  return CUID_PATTERN.test(id) || UUID_PATTERN.test(id);
}

export function invalidArtistIdResponse(field: string = "id") {
  return NextResponse.json(
    { error: `Invalid ${field} format` },
    { status: 400 }
  );
}

// ============================================
// OWNERSHIP VERIFICATION HELPER
// ============================================

/**
 * Verify that the requesting artist owns the specified resource
 * Useful for checking booking/availability ownership
 */
export async function verifyArtistOwnership(
  artistId: string,
  resourceType: "booking" | "availability",
  resourceId: string
): Promise<boolean> {
  switch (resourceType) {
    case "booking":
      const booking = await prisma.booking.findUnique({
        where: { id: resourceId },
        select: { artistId: true },
      });
      return booking?.artistId === artistId;
      
    case "availability":
      const availability = await prisma.availability.findUnique({
        where: { id: resourceId },
        select: { artistId: true },
      });
      return availability?.artistId === artistId;
      
    default:
      return false;
  }
}
