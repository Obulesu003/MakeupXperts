import { NextRequest, NextResponse } from "next/server";

/**
 * Validates cron job authentication
 * 
 * Usage in cron routes:
 * ```ts
 * import { verifyCronAuth } from "@/lib/cron-auth";
 * 
 * export async function GET(req: NextRequest) {
 *   const authError = verifyCronAuth(req);
 *   if (authError) return authError;
 *   
 *   // ... cron logic
 * }
 * ```
 */
export function verifyCronAuth(req: NextRequest): NextResponse | null {
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  // In production, CRON_SECRET must be set
  if (process.env.NODE_ENV === "production" && !cronSecret) {
    console.error("[CRON] FATAL: CRON_SECRET not configured in production!");
    return NextResponse.json(
      { error: "Server misconfigured" },
      { status: 500 }
    );
  }

  // If secret is set, validate it
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Auth passed
  return null;
}

/**
 * Higher-order function to wrap cron handlers with auth
 */
export function withCronAuth(
  handler: (req: NextRequest) => Promise<NextResponse>
) {
  return async (req: NextRequest): Promise<NextResponse> => {
    const authError = verifyCronAuth(req);
    if (authError) return authError;

    return handler(req);
  };
}
