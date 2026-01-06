# 🌐 API Design Skill

Comprehensive API design patterns for building robust, scalable APIs.

---

## REST API Design Principles

### Resource Naming

```
# ✅ GOOD - Nouns, plural, hierarchical
GET    /api/users
GET    /api/users/:id
POST   /api/users
PATCH  /api/users/:id
DELETE /api/users/:id

GET    /api/users/:id/orders         # Nested resource
GET    /api/artists/:id/bookings     # Related resources

# ❌ BAD - Verbs, inconsistent
GET    /api/getUser/:id
POST   /api/createUser
GET    /api/user                     # Singular
POST   /api/Users/new                # Mixed case
```

### HTTP Methods

| Method | Purpose | Idempotent | Safe |
|--------|---------|------------|------|
| GET | Read resource | Yes | Yes |
| POST | Create resource | No | No |
| PUT | Replace resource | Yes | No |
| PATCH | Partial update | Yes | No |
| DELETE | Remove resource | Yes | No |

### Status Codes

```typescript
// Success
200 OK                  // GET, PUT, PATCH success
201 Created             // POST success
204 No Content          // DELETE success

// Client Errors
400 Bad Request         // Validation failed
401 Unauthorized        // Not authenticated
403 Forbidden           // Authenticated but not authorized
404 Not Found           // Resource doesn't exist
409 Conflict            // Duplicate, race condition
422 Unprocessable       // Semantic error
429 Too Many Requests   // Rate limited

// Server Errors
500 Internal Error      // Unexpected error
502 Bad Gateway         // Upstream service failed
503 Service Unavailable // Overloaded, maintenance
504 Gateway Timeout     // Upstream timeout
```

---

## Next.js API Route Pattern

### Complete Route Handler

```typescript
// app/api/bookings/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { authOptions } from '@/lib/auth';
import { rateLimit } from '@/lib/rate-limit';

// Validation schemas
const createBookingSchema = z.object({
  artistId: z.string().cuid(),
  date: z.string().datetime(),
  serviceType: z.enum(['BRIDAL', 'PARTY', 'PHOTOSHOOT']),
  notes: z.string().max(500).optional(),
});

const querySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  status: z.enum(['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']).optional(),
});

// GET /api/bookings
export async function GET(req: NextRequest) {
  try {
    // 1. Authentication
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Parse & validate query params
    const searchParams = Object.fromEntries(req.nextUrl.searchParams);
    const query = querySchema.safeParse(searchParams);
    if (!query.success) {
      return NextResponse.json({
        error: 'Invalid query parameters',
        details: query.error.issues,
      }, { status: 400 });
    }

    const { page, limit, status } = query.data;

    // 3. Build query with authorization
    const where = {
      customerId: session.user.id, // Users only see their own
      ...(status && { status }),
    };

    // 4. Execute with pagination
    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          artist: { select: { id: true, fullName: true } },
        },
      }),
      prisma.booking.count({ where }),
    ]);

    // 5. Return with pagination metadata
    return NextResponse.json({
      data: bookings,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('GET /api/bookings error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/bookings
export async function POST(req: NextRequest) {
  try {
    // 1. Rate limiting
    const ip = req.headers.get('x-forwarded-for') ?? 'unknown';
    const { success } = await rateLimit(ip, 10, '1m');
    if (!success) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
    }

    // 2. Authentication
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 3. Parse & validate body
    const body = await req.json();
    const validation = createBookingSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({
        error: 'Validation failed',
        details: validation.error.issues,
      }, { status: 400 });
    }

    const { artistId, date, serviceType, notes } = validation.data;

    // 4. Business logic validation
    const artist = await prisma.artist.findUnique({
      where: { id: artistId, status: 'APPROVED' },
    });
    if (!artist) {
      return NextResponse.json({ error: 'Artist not found' }, { status: 404 });
    }

    // Check availability
    const existingBooking = await prisma.booking.findFirst({
      where: {
        artistId,
        date: new Date(date),
        status: { in: ['PENDING', 'CONFIRMED'] },
      },
    });
    if (existingBooking) {
      return NextResponse.json({ error: 'Time slot not available' }, { status: 409 });
    }

    // 5. Create resource
    const booking = await prisma.booking.create({
      data: {
        customerId: session.user.id,
        artistId,
        eventDate: new Date(date),
        serviceType,
        notes,
        status: 'PENDING',
        amount: artist[`${serviceType.toLowerCase()}Package`] ?? 0,
      },
      include: {
        artist: { select: { id: true, fullName: true } },
      },
    });

    // 6. Return created resource
    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    console.error('POST /api/bookings error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

### Dynamic Route with ID

```typescript
// app/api/bookings/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';

interface RouteParams {
  params: { id: string };
}

// GET /api/bookings/:id
export async function GET(req: NextRequest, { params }: RouteParams) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const booking = await prisma.booking.findUnique({
    where: { id: params.id },
    include: { artist: true },
  });

  if (!booking) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  // Authorization check
  if (booking.customerId !== session.user.id && session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  return NextResponse.json(booking);
}

// PATCH /api/bookings/:id
export async function PATCH(req: NextRequest, { params }: RouteParams) {
  // Similar pattern with partial update
}

// DELETE /api/bookings/:id
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  // Similar pattern with deletion
}
```

---

## Request Validation with Zod

### Common Schemas

```typescript
import { z } from 'zod';

// Reusable schemas
const emailSchema = z.string().email('Invalid email');
const phoneSchema = z.string().regex(/^\+?[1-9]\d{9,14}$/, 'Invalid phone');
const passwordSchema = z.string()
  .min(12, 'Minimum 12 characters')
  .regex(/[A-Z]/, 'Must contain uppercase')
  .regex(/[a-z]/, 'Must contain lowercase')
  .regex(/[0-9]/, 'Must contain digit')
  .regex(/[^A-Za-z0-9]/, 'Must contain special character');

// Pagination schema
const paginationSchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

// Date range schema
const dateRangeSchema = z.object({
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
}).refine(
  (data) => new Date(data.startDate) < new Date(data.endDate),
  { message: 'End date must be after start date' }
);
```

---

## Error Handling

### Consistent Error Response

```typescript
interface ApiError {
  error: string;
  code?: string;
  details?: unknown;
  requestId?: string;
}

// Error response helper
function errorResponse(
  message: string,
  status: number,
  details?: unknown
): NextResponse<ApiError> {
  return NextResponse.json({
    error: message,
    code: `ERR_${status}`,
    details,
    requestId: crypto.randomUUID(),
  }, { status });
}

// Usage
return errorResponse('Validation failed', 400, validation.error.issues);
return errorResponse('User not found', 404);
return errorResponse('Rate limit exceeded', 429);
```

### Global Error Handler

```typescript
// lib/api-handler.ts
type Handler = (req: NextRequest, context: any) => Promise<NextResponse>;

export function withErrorHandler(handler: Handler): Handler {
  return async (req, context) => {
    try {
      return await handler(req, context);
    } catch (error) {
      console.error('API Error:', error);
      
      if (error instanceof z.ZodError) {
        return NextResponse.json({
          error: 'Validation failed',
          details: error.issues,
        }, { status: 400 });
      }
      
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          return NextResponse.json({ error: 'Not found' }, { status: 404 });
        }
        if (error.code === 'P2002') {
          return NextResponse.json({ error: 'Already exists' }, { status: 409 });
        }
      }
      
      return NextResponse.json({
        error: 'Internal server error',
      }, { status: 500 });
    }
  };
}

// Usage
export const GET = withErrorHandler(async (req, { params }) => {
  // Handler code - errors automatically caught
});
```

---

## Response Formatting

### Envelope Pattern

```typescript
// Standard response envelope
interface ApiResponse<T> {
  data: T;
  meta?: {
    pagination?: PaginationMeta;
    [key: string]: unknown;
  };
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// Success response helper
function successResponse<T>(
  data: T,
  meta?: ApiResponse<T>['meta']
): NextResponse<ApiResponse<T>> {
  return NextResponse.json({ data, meta });
}

// Usage
return successResponse(bookings, {
  pagination: {
    page: 1,
    limit: 20,
    total: 100,
    totalPages: 5,
    hasNext: true,
    hasPrev: false,
  },
});
```

---

## Webhook Design

```typescript
// app/api/webhooks/payment/route.ts
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get('x-webhook-signature');
    
    // 1. Verify signature
    const expectedSignature = crypto
      .createHmac('sha256', process.env.WEBHOOK_SECRET!)
      .update(body)
      .digest('hex');
    
    if (!signature || !crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    )) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    // 2. Parse payload
    const payload = JSON.parse(body);
    
    // 3. Idempotency check
    const existingEvent = await prisma.webhookEvent.findUnique({
      where: { eventId: payload.id },
    });
    if (existingEvent) {
      return NextResponse.json({ message: 'Already processed' }, { status: 200 });
    }

    // 4. Process event
    await prisma.$transaction(async (tx) => {
      // Record event
      await tx.webhookEvent.create({
        data: { eventId: payload.id, type: payload.type, payload: body },
      });
      
      // Handle based on type
      switch (payload.type) {
        case 'payment.success':
          await handlePaymentSuccess(tx, payload.data);
          break;
        case 'payment.failed':
          await handlePaymentFailed(tx, payload.data);
          break;
      }
    });

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error('Webhook error:', error);
    // Return 200 to prevent retries for invalid payload
    return NextResponse.json({ error: 'Processing failed' }, { status: 200 });
  }
}
```

---

## API Documentation (OpenAPI)

```yaml
# openapi.yaml
openapi: 3.0.3
info:
  title: Booking API
  version: 1.0.0
  
paths:
  /api/bookings:
    get:
      summary: List bookings
      security:
        - bearerAuth: []
      parameters:
        - name: page
          in: query
          schema:
            type: integer
            default: 1
        - name: limit
          in: query
          schema:
            type: integer
            maximum: 100
            default: 20
      responses:
        '200':
          description: List of bookings
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    type: array
                    items:
                      $ref: '#/components/schemas/Booking'
                  pagination:
                    $ref: '#/components/schemas/Pagination'
        '401':
          $ref: '#/components/responses/Unauthorized'

components:
  schemas:
    Booking:
      type: object
      properties:
        id:
          type: string
        artistId:
          type: string
        date:
          type: string
          format: date-time
        status:
          type: string
          enum: [PENDING, CONFIRMED, COMPLETED, CANCELLED]
```

---

## Quick Checklist

### API Route Checklist
- [ ] Authentication check
- [ ] Authorization check (role, ownership)
- [ ] Input validation (Zod)
- [ ] Rate limiting
- [ ] Proper status codes
- [ ] Consistent error format
- [ ] Pagination for lists
- [ ] Structured logging
