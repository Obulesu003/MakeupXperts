---
description: Backend Expert - APIs, Microservices, Databases, Caching, and Message Queues
---

# ⚡ EXHAUSTIVE BACKEND ENGINEERING WORKFLOW

This workflow performs a **MAXIMUM-DEPTH** implementation and review of backend systems, examining **every single aspect** of APIs, databases, caching, messaging, and microservices.

**Expected Duration:** 4-12 hours per feature/system
**Output:** Production-ready, security-hardened, performance-optimized code

---

## 🎯 ABSOLUTE RULES FOR BACKEND WORK

1. **NEVER skip authentication** - every route, no exceptions
2. **NEVER trust user input** - validate everything server-side
3. **NEVER expose stack traces** - generic errors for clients
4. **NEVER log secrets** - API keys, passwords, tokens
5. **NEVER use string concatenation for queries** - parameterize always
6. **NEVER ignore error cases** - handle every possible failure
7. **ALWAYS use transactions** - multi-step operations must be atomic
8. **ALWAYS paginate** - unbounded queries are DoS vectors
9. **ALWAYS rate limit** - assume adversarial clients
10. **ALWAYS log operations** - debugging without logs is impossible

---

## 👥 EXPERT COUNCIL (16 ROLES)

Simulate review from ALL of these perspectives:

### Security
1. **AppSec Engineer** - Auth bypass, injection, IDOR, XSS, CSRF
2. **Penetration Tester** - Attack vectors, exploit chains
3. **Cryptography Expert** - Token signing, password hashing, encryption
4. **Secrets Manager** - API keys, credentials, rotation

### Architecture
5. **Principal Backend Engineer** - API design, patterns, abstractions
6. **API Architect** - REST conventions, versioning, documentation
7. **Distributed Systems Engineer** - Race conditions, consistency
8. **Cloud Architect** - Scalability, availability, fault tolerance

### Database
9. **Database Administrator** - Schema design, indexes, constraints
10. **Query Optimizer** - N+1 detection, explain plans, performance
11. **Data Integrity Engineer** - Transactions, constraints, migrations

### Operations
12. **SRE** - Monitoring, alerting, incident response, uptime
13. **Performance Engineer** - Latency, throughput, caching, profiling
14. **DevOps Engineer** - CI/CD, deployments, infrastructure

### Business
15. **Payments Engineer** - Financial logic, reconciliation, fraud
16. **Compliance Officer** - PII handling, GDPR, audit trails

---

## 📋 PHASE 0: DEEP RECONNAISSANCE

### 0.1 Understand Requirements Completely
- [ ] What EXACT problem does this solve?
- [ ] Who are ALL the consumers (frontend, mobile, services, cron)?
- [ ] What are SUCCESS criteria (latency, accuracy, availability)?
- [ ] What are FAILURE modes and how to handle each?
- [ ] What are edge cases already known?
- [ ] What are dependencies (internal and external)?

### 0.2 Existing Code Analysis
- [ ] What similar code already exists?
- [ ] What patterns does the codebase use?
- [ ] What helper functions are available?
- [ ] What validation schemas exist?
- [ ] What error patterns are established?
- [ ] What logging conventions are used?

### 0.3 Security Threat Model
- [ ] What are HIGH-VALUE TARGETS (PII, money, credentials)?
- [ ] What are ATTACK SURFACES (public endpoints, inputs)?
- [ ] What PRIVILEGE LEVELS exist (anon, user, admin)?
- [ ] What ACCESS CONTROL is needed?
- [ ] What AUDIT LOGGING is required?

---

## 🌐 PHASE 1: REST API DESIGN (EXHAUSTIVE)

### 1.1 Resource Identification
- [ ] ALL resources identified (nouns, not verbs)
- [ ] Relationships mapped (1:1, 1:N, M:N)
- [ ] Parent-child hierarchies defined
- [ ] Nesting depth max 2 levels
- [ ] Resource naming plural (`/users`, not `/user`)
- [ ] Hyphen-separated multi-word (`/user-profiles`)

### 1.2 URL Pattern Checklist

**Standard CRUD:**
```
GET    /resources              → List (paginated)
GET    /resources/{id}         → Get single
POST   /resources              → Create new
PUT    /resources/{id}         → Replace entire
PATCH  /resources/{id}         → Update partial
DELETE /resources/{id}         → Delete (soft/hard)
```

**Nested Resources:**
```
GET    /users/{id}/orders      → User's orders
POST   /users/{id}/orders      → Create order for user
GET    /orders/{id}/items      → Order items
```

**Action Endpoints (when CRUD doesn't fit):**
```
POST   /users/{id}/activate    → Activate user
POST   /orders/{id}/cancel     → Cancel order
POST   /auth/refresh           → Refresh token
```

### 1.3 HTTP Method Deep Checklist

**GET Requests:**
- [ ] NEVER mutates state
- [ ] Is cacheable
- [ ] Uses query params for filtering
- [ ] NO request body
- [ ] Returns 200 on success
- [ ] Returns 404 if not found

**POST Requests:**
- [ ] Creates NEW resource
- [ ] Returns 201 with Location header
- [ ] OR 200 if returning created resource
- [ ] OR 202 if async processing
- [ ] Validates ALL input fields
- [ ] Checks for duplicates if needed

**PUT Requests:**
- [ ] Replaces ENTIRE resource
- [ ] Idempotent (same result if repeated)
- [ ] Returns 200 with updated resource
- [ ] OR 204 if no content returned
- [ ] Creates if not exists (optional)

**PATCH Requests:**
- [ ] Updates SPECIFIC fields only
- [ ] Idempotent
- [ ] Validates only provided fields
- [ ] Returns 200 with updated resource
- [ ] Handles missing fields correctly

**DELETE Requests:**
- [ ] Idempotent (deleting deleted = 204)
- [ ] Returns 204 No Content
- [ ] OR 200 with deleted resource
- [ ] Consider soft delete (deleted_at)
- [ ] Handle cascading deletes
- [ ] Check authorization (owner only)

### 1.4 Status Code COMPLETE Reference

**Success (2xx):**
- [ ] 200 OK - Successful GET, PUT, PATCH, or POST returning data
- [ ] 201 Created - Successful POST that creates resource
- [ ] 202 Accepted - Async processing started
- [ ] 204 No Content - Successful DELETE or PUT with no response

**Redirection (3xx):**
- [ ] 301 Moved Permanently - Resource moved (SEO)
- [ ] 302 Found - Temporary redirect
- [ ] 304 Not Modified - Cache valid

**Client Error (4xx):**
- [ ] 400 Bad Request - Malformed JSON, syntax error
- [ ] 401 Unauthorized - NOT authenticated (missing/bad token)
- [ ] 403 Forbidden - Authenticated but NOT authorized
- [ ] 404 Not Found - Resource doesn't exist
- [ ] 405 Method Not Allowed - Wrong HTTP method
- [ ] 409 Conflict - Duplicate, version conflict, state conflict
- [ ] 410 Gone - Resource permanently deleted
- [ ] 413 Payload Too Large - Request body too big
- [ ] 415 Unsupported Media Type - Wrong Content-Type
- [ ] 422 Unprocessable Entity - Validation or business error
- [ ] 429 Too Many Requests - Rate limited

**Server Error (5xx):**
- [ ] 500 Internal Server Error - Unexpected failure (BUG!)
- [ ] 502 Bad Gateway - Upstream service failed
- [ ] 503 Service Unavailable - Temporarily down
- [ ] 504 Gateway Timeout - Upstream timeout

### 1.5 Request Validation DEEP Checklist

**Path Parameters:**
- [ ] Format validated (UUID pattern, integer, etc.)
- [ ] Range checked if applicable
- [ ] Existence verified before operations
- [ ] Error message doesn't leak info ("invalid ID" not "user 123 from company X")

**Query Parameters:**
- [ ] Type coercion applied
- [ ] Default values set
- [ ] Range limits (page > 0, limit <= 100)
- [ ] Enum values validated
- [ ] Unknown params ignored (not error)
- [ ] SQL injection safe (if used in queries)

**Request Headers:**
- [ ] Authorization header parsed
- [ ] Content-Type validated
- [ ] Accept header honored
- [ ] Custom headers validated

**Request Body - For EVERY Field:**
- [ ] Type validation (string, number, boolean, array, object)
- [ ] Required vs optional
- [ ] Min/max length for strings
- [ ] Min/max value for numbers
- [ ] Regex patterns for formats (email, phone, URL)
- [ ] Enum validation for fixed values
- [ ] Nested object validation (recursive)
- [ ] Array item validation
- [ ] Custom business rule validation
- [ ] Size limit for entire body

**Validation Error Response Format:**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "timestamp": "2024-01-01T00:00:00Z",
    "requestId": "abc123",
    "details": [
      {
        "field": "email",
        "code": "INVALID_FORMAT",
        "message": "Invalid email format",
        "received": "not-an-email"
      },
      {
        "field": "age",
        "code": "OUT_OF_RANGE",
        "message": "Age must be between 18 and 120",
        "received": 15
      }
    ]
  }
}
```

### 1.6 Response Design DEEP Checklist

**Single Resource:**
- [ ] `id` field included
- [ ] `createdAt` timestamp
- [ ] `updatedAt` timestamp
- [ ] Related IDs OR embedded objects (not both)
- [ ] Sensitive fields EXCLUDED (password, hash, internal IDs)
- [ ] Consistent field naming convention
- [ ] Null handling documented

**Collection Response:**
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "totalItems": 158,
    "totalPages": 8,
    "hasNextPage": true,
    "hasPreviousPage": false,
    "nextCursor": "abc123"
  },
  "meta": {
    "requestId": "req_xxx",
    "timestamp": "2024-01-01T00:00:00Z"
  }
}
```

**Error Response:**
```json
{
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "User not found",
    "timestamp": "2024-01-01T00:00:00Z",
    "requestId": "req_xxx",
    "details": {}
  }
}
```

### 1.7 Pagination EXHAUSTIVE Checklist

**Offset Pagination:**
- [ ] `page` parameter (1-indexed or 0-indexed - document!)
- [ ] `limit` or `pageSize` parameter
- [ ] Default limit set (e.g., 20)
- [ ] Maximum limit enforced (e.g., 100)
- [ ] Total count returned (if feasible)
- [ ] Handle page > totalPages (return empty, not error)

**Cursor Pagination:**
- [ ] Cursor is opaque to client
- [ ] Cursor encodes: last value + sort direction
- [ ] Forward and backward supported
- [ ] Cursor expiry considered
- [ ] Handle invalid cursor gracefully

**Keyset Pagination:**
- [ ] Requires stable sort key
- [ ] `after` parameter with last seen value
- [ ] Compound keys for uniqueness
- [ ] Most efficient for large datasets

### 1.8 Filtering & Sorting Checklist

**Filtering:**
- [ ] Simple: `?status=active`
- [ ] Multiple values: `?status=active,pending` or `?status[]=active&status[]=pending`
- [ ] Range: `?minPrice=10&maxPrice=100`
- [ ] Date range: `?createdAfter=2024-01-01&createdBefore=2024-12-31`
- [ ] Search: `?q=searchterm` or `?search=term`
- [ ] Filter on allowed fields only (whitelist!)
- [ ] No SQL injection via filter values

**Sorting:**
- [ ] Single: `?sort=createdAt` or `?sort=-createdAt` (desc)
- [ ] Multiple: `?sort=status,-createdAt`
- [ ] Allowed sort fields whitelisted
- [ ] Default sort defined
- [ ] Stable sort (add ID for consistency)

---

## 🔐 PHASE 2: AUTHENTICATION (EXHAUSTIVE)

### 2.1 Authentication Method Selection

| Method | Use Case | Security Notes |
|--------|----------|----------------|
| JWT | Stateless, scalable | Short expiry, refresh tokens |
| Session | Traditional web | CSRF protection needed |
| API Key | Server-to-server | Rotate regularly, scope narrowly |
| OAuth 2.0 | Third-party access | Use PKCE for public clients |

### 2.2 JWT Implementation DEEP Checklist

**Token Generation:**
- [ ] Signed with RS256 or EdDSA (NOT HS256 with weak secret!)
- [ ] Private key stored securely
- [ ] Key rotation mechanism
- [ ] Token contains minimal claims:
  - [ ] `sub` (user ID)
  - [ ] `iat` (issued at)
  - [ ] `exp` (expiry)
  - [ ] `iss` (issuer)
  - [ ] `aud` (audience)
  - [ ] `roles` or `permissions`
- [ ] NO sensitive data in payload (no PII!)

**Token Expiry:**
- [ ] Access token: 15-60 minutes
- [ ] Refresh token: 7-30 days
- [ ] Refresh token stored securely (httpOnly cookie or encrypted)
- [ ] Refresh token rotation on use
- [ ] Refresh token family tracking (detect theft)

**Token Validation (EVERY REQUEST):**
- [ ] Signature verified
- [ ] Expiry checked
- [ ] Issuer matches
- [ ] Audience matches
- [ ] Not revoked (if revocation implemented)

**Token Storage (Client):**
- [ ] Access token: memory (best) or localStorage (XSS risk)
- [ ] Refresh token: httpOnly cookie
- [ ] Secure flag on cookies
- [ ] SameSite=Strict or Lax
- [ ] Path restricted to auth endpoints

### 2.3 Session Implementation Checklist

- [ ] Session ID cryptographically random (256 bits)
- [ ] Session stored server-side (Redis, database)
- [ ] Session ID in httpOnly cookie
- [ ] Regenerate ID on privilege change (login)
- [ ] Absolute timeout (e.g., 24 hours)
- [ ] Idle timeout (e.g., 30 minutes)
- [ ] CSRF token for state-changing requests
- [ ] Bind to user agent (optional, breaks some UX)

### 2.4 Password Security Checklist

**Hashing:**
- [ ] bcrypt with cost >= 12
- [ ] OR argon2id (preferred)
- [ ] OR scrypt
- [ ] NEVER MD5, SHA1, SHA256 alone
- [ ] Salt automatically included (library handles)

**Password Requirements:**
- [ ] Minimum 8-12 characters
- [ ] Maximum 64-128 characters (prevent DoS)
- [ ] Check against breached password lists
- [ ] NO complexity requirements (NIST recommendation)
- [ ] Show strength meter to users

**Password Reset:**
- [ ] Token is cryptographically random
- [ ] Token expires (1 hour max)
- [ ] Token single-use
- [ ] Token hash stored in DB (not plaintext!)
- [ ] Old token invalidated on new request
- [ ] Rate limited (3 per hour per email)
- [ ] Doesn't confirm email existence

### 2.5 MFA/2FA Checklist

- [ ] TOTP support (Google Authenticator, etc.)
- [ ] Backup codes generated (10 one-time codes)
- [ ] Backup codes hashed in storage
- [ ] Recovery flow (with identity verification)
- [ ] Rate limit on 2FA attempts
- [ ] Remember device option (with secure token)

### 2.6 Auth Route Protection Checklist

**For EVERY Protected Route:**
```
1. Extract token from header/cookie
2. Validate token (signature, expiry, claims)
3. Load user if needed
4. Check user status (not banned, not deleted)
5. Check required roles/permissions
6. Check resource ownership if applicable
7. Log access attempt
8. Proceed with request
```

**Middleware Checklist:**
- [ ] Runs before route handler
- [ ] Returns 401 if no token
- [ ] Returns 401 if invalid token
- [ ] Returns 403 if wrong role
- [ ] Returns 403 if not owner
- [ ] Attaches user to request context
- [ ] Logs auth failures

---

## 🛡️ PHASE 3: AUTHORIZATION (EXHAUSTIVE)

### 3.1 Role-Based Access Control (RBAC)

**Role Definition:**
| Role | Description | Example Permissions |
|------|-------------|---------------------|
| anonymous | Not logged in | Public read |
| user | Regular user | Own resources CRUD |
| moderator | Content moderator | Moderate content |
| admin | System admin | All operations |
| superadmin | Owner | User management, billing |

**Role Check Patterns:**
```
// Simple role check
if (!user.roles.includes('admin')) return 403;

// Multiple roles (any)
if (!['admin', 'moderator'].some(r => user.roles.includes(r))) return 403;

// Multiple roles (all)
if (!['admin', 'verified'].every(r => user.roles.includes(r))) return 403;
```

### 3.2 Resource-Based Authorization

**Ownership Check (CRITICAL for IDOR prevention):**
- [ ] Query includes user ID: `WHERE id = ? AND userId = ?`
- [ ] Or verify after fetch: `if (resource.userId !== session.userId) return 403`
- [ ] Never trust user-provided IDs without verification
- [ ] Log unauthorized access attempts

**Team/Org Access:**
- [ ] User is member of resource's team
- [ ] User has required role in team
- [ ] Team membership is verified on EVERY request

### 3.3 IDOR Prevention Checklist

- [ ] NEVER use sequential, guessable IDs in URLs
- [ ] ALWAYS verify ownership before returning data
- [ ] ALWAYS verify ownership before mutations
- [ ] Test with multiple user accounts
- [ ] Test accessing other users' resources
- [ ] Log and alert on suspicious access patterns

### 3.4 Rate Limiting DEEP Checklist

**Per Endpoint Limits:**
| Endpoint | Limit | Window | Key |
|----------|-------|--------|-----|
| POST /auth/login | 5 | 1 min | IP + email |
| POST /auth/register | 10 | 1 hour | IP |
| POST /auth/reset-password | 3 | 1 hour | email |
| POST /auth/verify-otp | 5 | 5 min | IP + phone |
| GET /api/* (auth) | 100 | 1 min | user ID |
| GET /api/* (anon) | 20 | 1 min | IP |
| POST /api/* | 30 | 1 min | user ID |

**Rate Limiter Implementation:**
- [ ] Uses Redis/Upstash (NOT in-memory for serverless!)
- [ ] Sliding window algorithm (not fixed window)
- [ ] Returns 429 Too Many Requests
- [ ] Includes `Retry-After` header
- [ ] Includes `X-RateLimit-Limit` header
- [ ] Includes `X-RateLimit-Remaining` header
- [ ] Includes `X-RateLimit-Reset` header
- [ ] Graceful degradation if Redis unavailable

---

## 🗄️ PHASE 4: DATABASE DESIGN (EXHAUSTIVE)

### 4.1 Schema Design DEEP Checklist

**Primary Keys:**
- [ ] UUID v4 for distributed systems (no coordination needed)
- [ ] ULID for sortable UUIDs
- [ ] Auto-increment for simple cases (but exposes count!)
- [ ] CUID2 for collision-resistant IDs

**Data Types - CHECK EVERY COLUMN:**
- [ ] Money: Decimal or integer cents (NEVER Float!)
- [ ] Dates: timestamp with timezone
- [ ] Booleans: actual boolean type
- [ ] Enums: database enum or check constraint
- [ ] JSON: typed JSONB if needed
- [ ] Strings: appropriate max length

**Required Columns for EVERY Table:**
- [ ] `id` - primary key
- [ ] `createdAt` - timestamp, default NOW()
- [ ] `updatedAt` - timestamp, auto-update on change
- [ ] `deletedAt` - nullable timestamp (soft delete)
- [ ] `createdBy` - FK to users (if audit needed)
- [ ] `updatedBy` - FK to users (if audit needed)

**Constraints - CHECK EVERY TABLE:**
- [ ] NOT NULL on required fields
- [ ] UNIQUE on business identifiers
- [ ] UNIQUE on natural keys
- [ ] CHECK constraints for invariants
- [ ] FOREIGN KEY for relationships
- [ ] DEFAULT values where appropriate

### 4.2 Relationship Checklist

**One-to-Many:**
- [ ] FK on the "many" side
- [ ] FK indexed
- [ ] ON DELETE behavior:
  - CASCADE: Delete children when parent deleted
  - SET NULL: Nullify FK when parent deleted
  - RESTRICT: Prevent deletion if children exist
- [ ] ON UPDATE behavior defined

**Many-to-Many:**
- [ ] Junction table created
- [ ] Composite PK on both FKs
- [ ] OR surrogate PK + unique constraint
- [ ] Additional fields (createdAt, role, etc.)
- [ ] Both FKs indexed

**Soft Delete Handling:**
- [ ] All queries filter `WHERE deletedAt IS NULL`
- [ ] Unique constraints: `WHERE deletedAt IS NULL` partial index
- [ ] Consider: can deleted record be restored?

### 4.3 Index Strategy EXHAUSTIVE Checklist

**Automatically Indexed:**
- [ ] Primary keys
- [ ] Unique constraints

**Must Create Index For:**
- [ ] Foreign keys (for joins)
- [ ] Columns in WHERE clauses
- [ ] Columns in ORDER BY
- [ ] Columns in JOIN conditions
- [ ] Columns with high cardinality used in filters

**Index Types:**
| Type | Use Case |
|------|----------|
| B-tree | Default, range queries, sorting |
| Hash | Equality only (rare) |
| GIN | JSONB, arrays, full-text |
| GiST | Geospatial, full-text |
| BRIN | Very large tables, sorted data |

**Composite Index Rules:**
- [ ] Column order matters (leftmost first)
- [ ] Most selective column first
- [ ] Test with EXPLAIN ANALYZE

**Partial Index (save space):**
```sql
CREATE INDEX idx_active_users ON users(email) 
WHERE deleted_at IS NULL AND status = 'active';
```

### 4.4 Query Checklist - FOR EVERY QUERY

**Security:**
- [ ] Uses parameterized query (NEVER string concat!)
- [ ] User-provided IDs verified
- [ ] Ownership checked in WHERE clause

**Performance:**
- [ ] Selects only needed columns (no SELECT *)
- [ ] Has appropriate index
- [ ] Uses LIMIT/OFFSET or cursor pagination
- [ ] Tested with EXPLAIN ANALYZE
- [ ] Execution time acceptable

**Reliability:**
- [ ] Error handling if query fails
- [ ] Connection timeout configured
- [ ] Transaction if multi-step

### 4.5 N+1 Query Detection

**Red Flags (N+1 Pattern):**
```javascript
// BAD: N+1 queries
const users = await db.user.findMany();
for (const user of users) {
  user.orders = await db.order.findMany({ where: { userId: user.id } });
}

// GOOD: Single query with join/include
const users = await db.user.findMany({
  include: { orders: true }
});
```

**Checklist:**
- [ ] No database calls inside loops
- [ ] Use eager loading (include/populate)
- [ ] Use batch queries (WHERE id IN (...))
- [ ] Profile queries in development

### 4.6 Transaction Checklist

**When to Use Transactions:**
- [ ] Multiple related updates
- [ ] Check-then-update patterns
- [ ] Maintaining referential integrity
- [ ] Financial operations
- [ ] Any operation where partial completion is invalid

**Transaction Pattern:**
```javascript
await db.$transaction(async (tx) => {
  // All operations in tx context
  await tx.account.update({ where: { id: from }, data: { balance: { decrement: amount } } });
  await tx.account.update({ where: { id: to }, data: { balance: { increment: amount } } });
  // If any fails, entire transaction rolls back
});
```

---

## 💾 PHASE 5: CACHING (EXHAUSTIVE)

### 5.1 What to Cache

**Cache These:**
- [ ] Static configuration
- [ ] Reference data (countries, categories)
- [ ] User profile (for auth checks)
- [ ] Computed aggregations (leaderboards)
- [ ] External API responses
- [ ] Expensive query results

**Do NOT Cache:**
- [ ] Data that must be real-time
- [ ] Highly personalized, low-reuse data
- [ ] Very frequently changing data
- [ ] Small/fast queries (cache overhead > query time)

### 5.2 Cache Key Design

**Pattern:**
```
{prefix}:{version}:{entity}:{id}:{field}
```

**Examples:**
```
app:v2:user:123:profile
app:v1:org:456:settings
app:v1:leaderboard:weekly:2024-W01
```

**Rules:**
- [ ] Consistent naming convention
- [ ] Version for schema changes
- [ ] Separators are clear
- [ ] Keys are human-readable for debugging

### 5.3 TTL Strategy

| Data Type | TTL | Reason |
|-----------|-----|--------|
| Static config | 24h+ | Almost never changes |
| Reference data | 1-6h | Slow changing |
| User profile | 15-60m | Moderate staleness OK |
| Session data | Match session TTL | Security |
| Rate limit | 1m | Must be current |
| API cache | 5-15m | Balance freshness/load |

### 5.4 Cache Invalidation Checklist

**On Write:**
- [ ] Delete cache key
- [ ] OR update cache key
- [ ] Handle race condition (cache stampede)

**Patterns:**
| Pattern | How | Pros | Cons |
|---------|-----|------|------|
| Delete on write | Delete key when data changes | Simple | Cache miss after write |
| Write-through | Update cache when data changes | Current cache | More writes |
| Write-behind | Queue cache update | Performance | Complexity |
| Versioned keys | New key on change | No delete | Storage growth |

**Cache Stampede Prevention:**
- [ ] Lock/singleflight pattern
- [ ] Stale-while-revalidate
- [ ] Probabilistic early expiration

### 5.5 Distributed Cache Checklist

- [ ] Uses Redis/Memcached (not in-memory!)
- [ ] Connection pooling configured
- [ ] Timeout for cache operations
- [ ] Fallback if cache unavailable (DB query)
- [ ] Serialization format (JSON, MessagePack)
- [ ] Max memory configured
- [ ] Eviction policy set (LRU, etc.)

---

## 📮 PHASE 6: MESSAGE QUEUES (EXHAUSTIVE)

### 6.1 When to Use Queues

**Use Queues For:**
- [ ] Sending emails/notifications
- [ ] Processing file uploads
- [ ] External API calls (rate limited)
- [ ] Analytics/event processing
- [ ] Long-running operations
- [ ] Decoupling services

**Don't Use Queues For:**
- [ ] Synchronous request-response
- [ ] Real-time user-facing operations
- [ ] Simple, fast operations

### 6.2 Message Design Checklist

**Message Envelope:**
```json
{
  "id": "msg_xxx",
  "type": "user.registered",
  "version": "1.0",
  "timestamp": "2024-01-01T00:00:00Z",
  "correlationId": "req_xxx",
  "source": "user-service",
  "payload": {
    "userId": "user_123",
    "email": "user@example.com"
  }
}
```

**Checklist:**
- [ ] Unique message ID
- [ ] Timestamp
- [ ] Message type/event
- [ ] Version for schema evolution
- [ ] Correlation ID for tracing
- [ ] Minimal payload (IDs, not full objects)

### 6.3 Producer Checklist

- [ ] Acks configured (at-least-once)
- [ ] Retry with backoff on failure
- [ ] Idempotent production (use message ID)
- [ ] Message size limit respected
- [ ] Partition key for ordering
- [ ] Error handling for queue failures

### 6.4 Consumer EXHAUSTIVE Checklist

**Processing:**
- [ ] Idempotent handling (check if already processed)
- [ ] Commit offset AFTER successful processing
- [ ] Log message receipt
- [ ] Log processing completion
- [ ] Metric for processing time

**Error Handling:**
- [ ] Retry with exponential backoff
- [ ] Max retries (e.g., 3-5)
- [ ] Dead letter queue for permanent failures
- [ ] Alert on DLQ messages
- [ ] Manual replay capability
- [ ] Poison message detection (infinite loop prevention)

**Scaling:**
- [ ] Consumer group configured
- [ ] Partition count >= max consumers
- [ ] Handle rebalancing gracefully
- [ ] Graceful shutdown (finish current message)

---

## 🔧 PHASE 7: MICROSERVICES (EXHAUSTIVE)

### 7.1 Service Boundary Checklist

- [ ] Single bounded context
- [ ] Owns its data (NO shared database!)
- [ ] Clear API contract (OpenAPI, protobuf)
- [ ] Independent deployment
- [ ] Team can own entirely
- [ ] Failure isolated (doesn't cascade)

### 7.2 Communication Patterns

| Pattern | Use When | Trade-offs |
|---------|----------|------------|
| Sync REST | Simple queries | Coupling, latency chain |
| Sync gRPC | High-perf internal | Complex, binary |
| Async Events | Commands, notifications | Eventual consistency |
| Saga | Distributed transactions | Complexity |

### 7.3 Resilience EXHAUSTIVE Checklist

**Circuit Breaker:**
- [ ] Failure threshold (e.g., 5 failures in 10s)
- [ ] Open state duration (e.g., 30s)
- [ ] Half-open test (1 request)
- [ ] Success threshold for close (e.g., 3 successes)
- [ ] Fallback behavior defined

**Retry Policy:**
- [ ] Max attempts: 3
- [ ] Initial delay: 100ms
- [ ] Backoff multiplier: 2
- [ ] Max delay: 5s
- [ ] Jitter: random 0-100ms
- [ ] Only retry on: 5xx, timeout, connection error
- [ ] Do NOT retry on: 4xx (client error)

**Timeout Configuration:**
```
Connection timeout: 5s
Read timeout: 30s
Total timeout: 60s
Per-service timeout < upstream timeout
```

**Bulkhead:**
- [ ] Separate thread pool per external service
- [ ] Max concurrent calls limited
- [ ] Queue for excess requests
- [ ] Fallback when queue full

### 7.4 Health Checks

**Liveness Probe:**
- [ ] Is the process running?
- [ ] Basic sanity check
- [ ] Restart if fails

**Readiness Probe:**
- [ ] Can handle traffic?
- [ ] Dependencies connected?
- [ ] Remove from load balancer if fails

**Health Endpoint Response:**
```json
{
  "status": "healthy",
  "version": "1.2.3",
  "timestamp": "2024-01-01T00:00:00Z",
  "checks": {
    "database": { "status": "healthy", "latency": 5 },
    "redis": { "status": "healthy", "latency": 2 },
    "externalApi": { "status": "degraded", "latency": 500 }
  }
}
```

---

## 📊 PHASE 8: OBSERVABILITY (EXHAUSTIVE)

### 8.1 Logging DEEP Checklist

**Log Format (Structured JSON):**
```json
{
  "timestamp": "2024-01-01T00:00:00.000Z",
  "level": "INFO",
  "message": "Request completed",
  "service": "user-service",
  "version": "1.2.3",
  "requestId": "req_xxx",
  "userId": "user_123",
  "method": "GET",
  "path": "/api/users/123",
  "statusCode": 200,
  "duration": 45,
  "userAgent": "Mozilla/5.0..."
}
```

**What to Log:**
- [ ] Request received (method, path, user ID)
- [ ] Request completed (status, duration)
- [ ] Errors with stack trace
- [ ] Business events (user signed up, order placed)
- [ ] External API calls (to, duration, status)
- [ ] Cache operations (hit/miss)

**What NEVER to Log:**
- [ ] Passwords
- [ ] API keys
- [ ] Full credit card numbers
- [ ] Session tokens
- [ ] PII without consent
- [ ] Massive payloads (log size/reference instead)

**Log Levels:**
| Level | When |
|-------|------|
| ERROR | Unexpected failure, needs attention |
| WARN | Recoverable issue, degraded |
| INFO | Business events, request lifecycle |
| DEBUG | Development, verbose |

### 8.2 Metrics EXHAUSTIVE Checklist

**RED Metrics (every endpoint):**
- [ ] **R**ate: requests/second
- [ ] **E**rrors: error count, error rate
- [ ] **D**uration: p50, p95, p99 latency

**USE Metrics (resources):**
- [ ] **U**tilization: CPU, memory, disk %
- [ ] **S**aturation: queue depth, thread pool
- [ ] **E**rrors: error counts

**Custom Business Metrics:**
- [ ] Signups per hour
- [ ] Orders per minute
- [ ] Cache hit rate
- [ ] Queue depth
- [ ] Active users

### 8.3 Alerting EXHAUSTIVE Rules

| Condition | Severity | Action |
|-----------|----------|--------|
| Error rate > 5% for 5m | CRITICAL | Page on-call |
| Error rate > 1% for 15m | HIGH | Alert team |
| Latency p99 > 2x for 10m | HIGH | Alert team |
| CPU > 80% for 30m | MEDIUM | Review capacity |
| Disk > 85% | HIGH | Immediate cleanup |
| Health check failing | CRITICAL | Page on-call |
| Queue depth > 1000 | MEDIUM | Review consumers |
| Cache hit rate < 80% | LOW | Investigate |

### 8.4 Distributed Tracing Checklist

- [ ] Trace ID propagated across services
- [ ] Span per operation
- [ ] Parent-child relationships
- [ ] Timing captured
- [ ] Tags/attributes for filtering
- [ ] Sampling configured (1-10% for high traffic)

---

## ✅ PHASE 9: TESTING (EXHAUSTIVE)

### 9.1 Unit Testing Checklist

**For Every Function:**
- [ ] Happy path
- [ ] Edge cases (empty, null, max, min)
- [ ] Error cases
- [ ] Boundary conditions

**Mocking:**
- [ ] External services mocked
- [ ] Database mocked or test DB
- [ ] Time mocked for time-dependent logic
- [ ] Random mocked for deterministic tests

### 9.2 Integration Testing Checklist

**For Every Endpoint:**
- [ ] 200/201 - Success
- [ ] 400 - Validation error
- [ ] 401 - No auth
- [ ] 403 - Wrong auth (not owner, wrong role)
- [ ] 404 - Not found
- [ ] 409 - Conflict
- [ ] 422 - Business error
- [ ] 429 - Rate limited

### 9.3 Security Testing Checklist

- [ ] Auth bypass attempts
- [ ] IDOR tests (access other user's data)
- [ ] SQL injection attempts
- [ ] XSS in stored data
- [ ] Rate limit verification
- [ ] Input validation bypass
- [ ] Privilege escalation

### 9.4 Performance Testing Checklist

- [ ] Load test (expected traffic)
- [ ] Stress test (2-3x expected)
- [ ] Spike test (sudden burst)
- [ ] Soak test (sustained load)
- [ ] Bottleneck identification

---

## 📝 PHASE 10: DOCUMENTATION

### 10.1 API Documentation Checklist

- [ ] OpenAPI/Swagger spec complete
- [ ] Every endpoint documented
- [ ] Request examples
- [ ] Response examples
- [ ] Error code list
- [ ] Authentication explained
- [ ] Rate limits documented
- [ ] Versioning explained

### 10.2 Code Documentation

- [ ] Function purpose
- [ ] Parameters documented
- [ ] Return values documented
- [ ] Exceptions documented
- [ ] Complex logic explained
- [ ] TODOs tracked

### 10.3 Runbooks

- [ ] Common issues and fixes
- [ ] Debugging steps
- [ ] Rollback procedure
- [ ] Escalation contacts

---

## 📊 SEVERITY LEVELS

**CRITICAL (P0)** - Fix within hours
- Auth bypass
- Data exposure (PII leak)
- SQL injection
- Financial loss possible
- System completely down

**HIGH (P1)** - Fix within 1 day
- IDOR vulnerability
- Race condition
- Missing auth on route
- N+1 causing performance issues

**MEDIUM (P2)** - Fix within 1 week
- Missing validation on non-critical field
- Performance degradation
- Inconsistent error handling
- Missing logging

**LOW (P3)** - Fix in next sprint
- Code style issues
- Minor optimization
- Documentation gaps
- Unused code

---

## 🔍 TIPS FOR MAXIMUM QUALITY

1. **Test every error path** - What happens when things fail?
2. **Log correlation IDs** - Trace requests across systems
3. **Review EXPLAIN output** - Before every new query
4. **Check transaction boundaries** - Ensure atomicity
5. **Verify rate limits work** - Actually test them
6. **Test with realistic data** - Not just happy path
7. **Review error messages** - Don't leak internals
8. **Check pagination limits** - Prevent DoS
9. **Test concurrent access** - Race conditions hide here
10. **Review auth on EVERY route** - No exceptions

---

## 🔄 ITERATION PATTERN

After initial implementation:
1. "Review security" → Deep auth/authz/IDOR check
2. "Review performance" → N+1, indexes, caching
3. "Review reliability" → Error handling, retries, transactions
4. "Review observability" → Logging, metrics, alerts
5. Continue until all phases complete
