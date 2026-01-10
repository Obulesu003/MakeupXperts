import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { rateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";
export { getClientIp };

// ============================================
// ADMIN AUTH & RATE LIMIT HELPER
// ============================================

export type AdminAuthResult = {
  success: true;
  session: any;
  adminId: string;
} | {
  success: false;
  response: NextResponse;
};

/**
 * Unified admin authentication and rate limiting
 * 
 * Features:
 * - Verifies session exists
 * - Verifies admin role against database (not just JWT)
 * - Applies rate limiting
 * - Returns proper 401/403/429 responses
 * 
 * Usage:
 * ```typescript
 * const auth = await verifyAdminAccess(request, "admin-read");
 * if (!auth.success) return auth.response;
 * // auth.session and auth.adminId available
 * ```
 */
export async function verifyAdminAccess(
  request: NextRequest,
  rateLimitKey: "admin-read" | "admin-write" | "admin-delete" | "admin-bulk" = "admin-read"
): Promise<AdminAuthResult> {
  // 1. Rate limit check
  const ip = getClientIp(request);
  const limit = await rateLimit(ip, rateLimitKey);
  
  if (!limit.allowed) {
    logger.warn("Admin rate limit exceeded", { 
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

  // 3. Verify admin role from database (not just JWT claim)
  // 3. Verify admin role from database (not just JWT claim)
  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });

    if (user?.role !== "ADMIN") {
      logger.warn("Non-admin attempted admin access", {
        event: "unauthorized_admin_access",
        userId: session.user.id,
        ip,
      });
      return {
        success: false,
        response: NextResponse.json(
          { error: "Forbidden - Admin access required" },
          { status: 403 }
        ),
      };
    }
  } catch (error) {
    logger.error("Admin verification DB Error", { error });
    return {
      success: false,
      response: NextResponse.json(
        { error: "System Error: Unable to verify permissions. Database might be unreachable." },
        { status: 500 }
      )
    };
  }

  return {
    success: true,
    session,
    adminId: session.user.id,
  };
}

// ============================================
// AUDIT LOGGING HELPERS
// ============================================

export type AdminAction = 
  | "artist_approved"
  | "artist_rejected"
  | "artist_suspended"
  | "artist_featured"
  | "artist_deleted"
  | "customer_banned"
  | "customer_warned"
  | "customer_status_changed"
  | "customer_points_adjusted"
  | "promo_created"
  | "promo_updated"
  | "promo_deleted"
  | "campaign_created"
  | "campaign_updated"
  | "campaign_deleted"
  | "campaign_emails_sent"
  | "flash_sale_created"
  | "flash_sale_updated"
  | "flash_sale_deleted"
  | "payout_approved"
  | "payout_rejected"
  | "payout_processed"
  | "alert_resolved"
  | "settings_updated";

export interface AuditLogParams {
  action: AdminAction;
  adminId: string;
  targetId?: string;
  targetType?: "artist" | "customer" | "promo" | "campaign" | "flashSale" | "payout" | "alert";
  details?: Record<string, any>;
  ip?: string;
}

/**
 * Log admin action for audit trail
 */
export function auditLog(params: AuditLogParams) {
  const { action, adminId, targetId, targetType, details, ip } = params;
  
  logger.info(`Admin action: ${action}`, {
    event: action,
    adminId,
    targetId,
    targetType,
    ...details,
    ip,
    timestamp: new Date().toISOString(),
  });
}

// ============================================
// PAGINATION HELPER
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

export function paginationMeta(page: number, limit: number, total: number) {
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

export function validationErrorResponse(error: any) {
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

export function isValidId(id: string | null | undefined): id is string {
  if (!id) return false;
  return CUID_PATTERN.test(id) || UUID_PATTERN.test(id);
}

export function invalidIdResponse(field: string = "id") {
  return NextResponse.json(
    { error: `Invalid ${field} format` },
    { status: 400 }
  );
}
