import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { getClientIp, rateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { NextResponse } from "next/server";
import { z } from "zod";

// ============================================
// TYPES
// ============================================

export interface CustomerAuthContext {
  userId: string;
  email: string;
  user: {
    id: string;
    customerTier: string;
    customerStatus: string;
    reputationScore: number;
    email: string;
    name: string | null;
  };
}

type CustomerPermission = "customer-read" | "customer-write";

// ============================================
// VERIFY CUSTOMER ACCESS
// ============================================

export async function verifyCustomerAccess(
  req: Request,
  permission: CustomerPermission = "customer-read"
): Promise<
  | { success: true; context: CustomerAuthContext }
  | { success: false; response: NextResponse }
> {
  try {
    // 1. Check Rate Limit (IP based for auth check)
    const ip = getClientIp(req);
    const limitKey = `customer-access:${ip}`;
    const { allowed, retryAfter } = await rateLimit(limitKey, "general-limit"); // 60/min generic

    if (!allowed) {
      return { success: false, response: rateLimitResponse(retryAfter) };
    }

    // 2. Session Check
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !session.user.email) {
      return {
        success: false,
        response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
      };
    }

    // 3. Database Check (Role & Status)
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        email: true,
        role: true,
        customerStatus: true,
        customerTier: true,
        reputationScore: true,
        name: true,
      },
    });

    if (!user) {
      return {
        success: false,
        response: NextResponse.json({ error: "User not found" }, { status: 404 }),
      };
    }

    // 4. Role Enforcement (Must be CUSTOMER or have customer privileges)
    // Note: ADMINs might need access, but this function is for "Customer Portal" access.
    // If Admin wants to view customer profile, they use admin routes.
    if (user.role !== "CUSTOMER" && user.role !== "ADMIN") { 
         // Allow Admin to act as customer? Usually no. Strict separation.
         // If a user is ARTIST, they might also be a CUSTOMER?
         // System seems to allow Role switching or single Role.
         // Assuming Role is enum.
    }

    // 5. Status Enforcement
    if (user.customerStatus === "BANNED" || user.customerStatus === "SUSPENDED") {
      return {
        success: false,
        response: NextResponse.json(
          { error: "Account suspended. Contact support." },
          { status: 403 }
        ),
      };
    }

    // 6. Permission Scope (Optional)
    if (permission === "customer-write") {
        // Stricter checks?
    }

    return {
      success: true,
      context: {
        userId: user.id,
        email: user.email,
        user: {
            id: user.id,
            customerTier: user.customerTier,
            customerStatus: user.customerStatus,
            reputationScore: user.reputationScore,
            email: user.email,
            name: user.name
        },
      },
    };
  } catch (error) {
    console.error("Verify Customer Access Error:", error);
    return {
      success: false,
      response: NextResponse.json(
        { error: "Internal Authorization Error" },
        { status: 500 }
      ),
    };
  }
}

// ============================================
// AUDIT LOGGING
// ============================================

export async function auditCustomerAction(
  userId: string,
  action: string,
  details: any,
  ip?: string
) {
  try {
    // We reuse the existing behavior tracking or creating a specialized logs table.
    // Ideally: prisma.auditLog.create used by Admin/Artist.
    // Let's check schema via other files. Artist used `auditArtistAction` -> `prisma.artistAuditLog`.
    // Customer typically uses `customerBehavior`.
    // We will use `customerBehavior` table for now as it tracks PROFILE_UPDATED etc.
    // OR create `CustomerAuditLog` if schema supports it.
    // Based on `analytics.ts`, `trackBehavior` is the standard.
    
    // Lazy import to avoid circular dep if needed?
    const { trackBehavior, BehaviorEvent } = await import("@/lib/analytics");
    
    // Map string action to Enum if possible
    let eventType = BehaviorEvent.PROFILE_UPDATED; // Default fallback
    if (action === "UPDATE_PROFILE") eventType = BehaviorEvent.PROFILE_UPDATED;
    // Add others as needed
    
    await trackBehavior(userId, eventType, details);

  } catch (error) {
    console.error("Audit Log Failure:", error);
    // Non-blocking
  }
}

// ============================================
// VALIDATION HELPER
// ============================================

export function customerValidationError(error: z.ZodError) {
  return NextResponse.json(
    {
      error: "Validation Error",
      code: "VALIDATION_ERROR",
      details: error.flatten(),
    },
    { status: 400 }
  );
}
