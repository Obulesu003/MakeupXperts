import { NextResponse } from "next/server";
import crypto from "crypto";

// Generate request ID using native crypto
const generateRequestId = () => crypto.randomUUID();

// ============================================
// STANDARDIZED ERROR RESPONSE
// ============================================

export interface ApiError {
  error: {
    code: string;
    message: string;
    requestId: string;
    timestamp: string;
    details?: Record<string, unknown>;
  };
}

export interface ApiSuccess<T> {
  data: T;
  meta?: {
    requestId: string;
    timestamp: string;
  };
}

/**
 * Create standardized error response
 */
export function errorResponse(
  code: string,
  message: string,
  status: number,
  details?: Record<string, unknown>,
): NextResponse<ApiError> {
  const requestId = generateRequestId();
  const timestamp = new Date().toISOString();

  return NextResponse.json(
    {
      error: {
        code,
        message,
        requestId,
        timestamp,
        ...(details && { details }),
      },
    },
    {
      status,
      headers: {
        "X-Request-Id": requestId,
      },
    },
  );
}

/**
 * Pre-configured error responses
 */
export const errors = {
  unauthorized: () => errorResponse("UNAUTHORIZED", "Authentication required", 401),

  forbidden: (message = "Access denied") =>
    errorResponse("FORBIDDEN", message, 403),

  notFound: (resource = "Resource") =>
    errorResponse("NOT_FOUND", `${resource} not found`, 404),

  validation: (details: Record<string, unknown>) =>
    errorResponse("VALIDATION_ERROR", "Validation failed", 400, details),

  conflict: (message: string) =>
    errorResponse("CONFLICT", message, 409),

  rateLimit: (retryAfter: number) => {
    const response = errorResponse(
      "RATE_LIMITED",
      "Too many requests. Please try again later.",
      429,
    );
    response.headers.set("Retry-After", retryAfter.toString());
    return response;
  },

  internal: (requestId?: string) =>
    errorResponse(
      "INTERNAL_ERROR",
      "An unexpected error occurred",
      500,
    ),

  badRequest: (message: string, details?: Record<string, unknown>) =>
    errorResponse("BAD_REQUEST", message, 400, details),

  serviceUnavailable: (message = "Service temporarily unavailable") =>
    errorResponse("SERVICE_UNAVAILABLE", message, 503),
};

/**
 * Create standardized success response with metadata
 */
export function successResponse<T>(
  data: T,
  status = 200,
): NextResponse<ApiSuccess<T>> {
  const requestId = generateRequestId();
  const timestamp = new Date().toISOString();

  return NextResponse.json(
    {
      data,
      meta: {
        requestId,
        timestamp,
      },
    },
    {
      status,
      headers: {
        "X-Request-Id": requestId,
      },
    },
  );
}

/**
 * Pagination response
 */
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
  meta: {
    requestId: string;
    timestamp: string;
  };
}

export function paginatedResponse<T>(
  data: T[],
  page: number,
  pageSize: number,
  totalItems: number,
): NextResponse<PaginatedResponse<T>> {
  const requestId = generateRequestId();
  const timestamp = new Date().toISOString();
  const totalPages = Math.ceil(totalItems / pageSize);

  return NextResponse.json(
    {
      data,
      pagination: {
        page,
        pageSize,
        totalItems,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
      meta: {
        requestId,
        timestamp,
      },
    },
    {
      status: 200,
      headers: {
        "X-Request-Id": requestId,
      },
    },
  );
}
