import { prisma } from "@/lib/prisma";

type AuditAction = 
  | "ARTIST_REGISTERED" 
  | "ARTIST_APPROVED" 
  | "ARTIST_REJECTED" 
  | "BOOKING_CREATED" 
  | "USER_LOGIN"
  | "SYSTEM_ERROR";

interface AuditLogParams {
  action: AuditAction;
  resourceId?: string;
  resourceType?: string;
  details?: Record<string, any>;
  userId?: string;
  ip?: string;
  userAgent?: string;
}

/**
 * Logs key system actions to the database for auditing and compliance.
 * Fails silently to force non-blocking behavior.
 */
export async function logAuditAction(params: AuditLogParams) {
  try {
    await prisma.auditLog.create({
      data: {
        action: params.action,
        resourceId: params.resourceId,
        resourceType: params.resourceType,
        details: params.details ? JSON.stringify(params.details) : undefined,
        userId: params.userId,
        ip: params.ip,
        userAgent: params.userAgent,
      },
    });
  } catch (error) {
    console.error(`[AUDIT LOG FAILURE] Action: ${params.action}`, error);
    // Silent failure: Audit logs should not break main flow
  }
}
