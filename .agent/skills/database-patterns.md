# 🗄️ Database Patterns Skill

Comprehensive database design and query patterns for robust data management.

---

## Schema Design Principles

### Normalization Levels

| Level | Rule | When to Use |
|-------|------|-------------|
| 1NF | No repeating groups | Always |
| 2NF | No partial dependencies | Usually |
| 3NF | No transitive dependencies | Usually |
| BCNF | Every determinant is a key | Complex domains |
| Denormalize | Duplicate for performance | Read-heavy, after measuring |

### Data Type Selection

```sql
-- ✅ GOOD - Appropriate types
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  amount DECIMAL(10, 2) NOT NULL,  -- Money: always DECIMAL
  quantity INTEGER NOT NULL,
  status VARCHAR(20) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ❌ BAD - Wrong types
CREATE TABLE orders_bad (
  id SERIAL,                  -- Use UUID for distributed
  amount FLOAT,               -- Never use FLOAT for money!
  quantity VARCHAR(10),       -- Why string for number?
  status TEXT                 -- Unbounded, waste of space
);
```

### Money Handling

```typescript
// ❌ BAD - Float precision issues
const price = 19.99;
const total = price * 3; // 59.97000000000001

// ✅ GOOD - Store as cents (integers)
const priceInCents = 1999;
const totalInCents = priceInCents * 3; // 5997

// Display
const displayPrice = (cents: number) => `$${(cents / 100).toFixed(2)}`;

// In Prisma schema
model Product {
  priceInCents Int // Store as cents
}

// Or use Decimal
model Product {
  price Decimal @db.Decimal(10, 2)
}
```

---

## Prisma Patterns

### Efficient Queries

```typescript
// ❌ BAD - N+1 Query
const users = await prisma.user.findMany();
for (const user of users) {
  const orders = await prisma.order.findMany({ where: { userId: user.id } });
  // This runs N+1 queries!
}

// ✅ GOOD - Include relations
const users = await prisma.user.findMany({
  include: {
    orders: true,
  },
});

// ✅ GOOD - Select only needed fields
const users = await prisma.user.findMany({
  select: {
    id: true,
    name: true,
    orders: {
      select: { id: true, amount: true },
      take: 5,
      orderBy: { createdAt: 'desc' },
    },
  },
});
```

### Pagination

```typescript
// Cursor-based (efficient for large datasets)
async function getOrders(cursor?: string, take = 20) {
  return prisma.order.findMany({
    take: take + 1, // Fetch one extra to check if more exist
    cursor: cursor ? { id: cursor } : undefined,
    skip: cursor ? 1 : 0,
    orderBy: { createdAt: 'desc' },
  });
}

// Usage
const orders = await getOrders();
const hasMore = orders.length > 20;
const nextCursor = hasMore ? orders[19].id : null;
const results = hasMore ? orders.slice(0, 20) : orders;

// Offset-based (simpler, less efficient)
async function getOrdersOffset(page = 1, pageSize = 20) {
  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.order.count(),
  ]);
  
  return {
    data: orders,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}
```

### Transactions

```typescript
// Automatic transaction with $transaction
const [order, payment] = await prisma.$transaction([
  prisma.order.create({ data: orderData }),
  prisma.payment.create({ data: paymentData }),
]);

// Interactive transaction (for complex logic)
const result = await prisma.$transaction(async (tx) => {
  // Check balance
  const wallet = await tx.wallet.findUnique({
    where: { userId },
  });
  
  if (wallet.balance < amount) {
    throw new Error('Insufficient balance');
  }
  
  // Deduct balance
  await tx.wallet.update({
    where: { userId },
    data: { balance: { decrement: amount } },
  });
  
  // Create transaction record
  return tx.transaction.create({
    data: { userId, amount, type: 'WITHDRAWAL' },
  });
}, {
  isolationLevel: 'Serializable', // Prevent race conditions
  maxWait: 5000, // Max time to wait for transaction slot
  timeout: 10000, // Max transaction duration
});
```

### Optimistic Locking

```typescript
// Add version field to model
model Order {
  id      String @id
  version Int    @default(0)
  status  String
}

// Update with version check
async function updateOrderStatus(id: string, newStatus: string, expectedVersion: number) {
  const updated = await prisma.order.updateMany({
    where: {
      id,
      version: expectedVersion, // Only update if version matches
    },
    data: {
      status: newStatus,
      version: { increment: 1 },
    },
  });
  
  if (updated.count === 0) {
    throw new Error('Concurrent modification detected');
  }
  
  return prisma.order.findUnique({ where: { id } });
}
```

---

## Query Optimization

### Index Design

```sql
-- Primary key (automatic)
CREATE TABLE users (
  id UUID PRIMARY KEY
);

-- Foreign keys (add manually)
CREATE INDEX idx_orders_user_id ON orders(user_id);

-- Composite index (order matters!)
CREATE INDEX idx_bookings_artist_date ON bookings(artist_id, event_date);

-- Partial index (for common filters)
CREATE INDEX idx_active_orders ON orders(status) WHERE status = 'ACTIVE';

-- Covering index (include columns for index-only scan)
CREATE INDEX idx_orders_user_cover ON orders(user_id) INCLUDE (amount, status);
```

### Prisma Index Example

```prisma
model Booking {
  id        String   @id @default(cuid())
  artistId  String
  date      DateTime
  status    String
  
  @@index([artistId])
  @@index([artistId, date])
  @@index([status])
}
```

### Query Analysis

```sql
-- EXPLAIN ANALYZE to see query plan
EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = '123';

-- Look for:
-- ✅ Index Scan (good)
-- ❌ Seq Scan on large tables (bad)
-- ❌ Nested Loop with high row counts (bad)
```

---

## Data Integrity

### Constraints

```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique  // Unique constraint
  balance   Int      @default(0)
  status    Status   @default(ACTIVE)
}

model Order {
  id         String   @id @default(cuid())
  customerId String
  customer   User     @relation(fields: [customerId], references: [id], onDelete: Restrict)
  amount     Int
  
  @@index([customerId])
}

enum Status {
  ACTIVE
  INACTIVE
  BANNED
}
```

### Check Constraints (Raw SQL)

```sql
ALTER TABLE orders ADD CONSTRAINT chk_amount_positive CHECK (amount > 0);
ALTER TABLE users ADD CONSTRAINT chk_balance_non_negative CHECK (balance >= 0);
```

---

## Soft Delete Pattern

```prisma
model User {
  id        String    @id @default(cuid())
  email     String    @unique
  deletedAt DateTime? // Null = not deleted
  
  @@index([deletedAt])
}
```

```typescript
// Middleware to filter soft-deleted records
prisma.$use(async (params, next) => {
  if (params.model === 'User') {
    if (params.action === 'findMany' || params.action === 'findFirst') {
      params.args.where = {
        ...params.args.where,
        deletedAt: null,
      };
    }
  }
  return next(params);
});

// Soft delete
await prisma.user.update({
  where: { id },
  data: { deletedAt: new Date() },
});

// Hard delete (bypass middleware)
await prisma.$executeRaw`DELETE FROM users WHERE id = ${id}`;
```

---

## Migration Best Practices

### Safe Migration Checklist

- [ ] Test migration on copy of production data
- [ ] Backward compatible (old code works with new schema)
- [ ] Has rollback plan
- [ ] No long-running locks on large tables
- [ ] Data migration handles nulls/edge cases

### Zero-Downtime Migrations

```sql
-- ❌ BAD - Locks table
ALTER TABLE users ADD COLUMN phone VARCHAR(20) NOT NULL;

-- ✅ GOOD - Three-step process
-- 1. Add nullable column
ALTER TABLE users ADD COLUMN phone VARCHAR(20);

-- 2. Backfill data (in batches)
UPDATE users SET phone = 'N/A' WHERE phone IS NULL LIMIT 1000;

-- 3. Add NOT NULL constraint
ALTER TABLE users ALTER COLUMN phone SET NOT NULL;
```

---

## Connection Pooling

```typescript
// prisma/client.ts
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query'] : [],
});

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// Configure connection pool in schema
// datasource db {
//   provider = "postgresql"
//   url      = env("DATABASE_URL")
//   // ?connection_limit=10&pool_timeout=30
// }
```

---

## Quick Reference

### Common Query Patterns

| Pattern | Use Case |
|---------|----------|
| `findUnique` | Get by primary key |
| `findFirst` | Get first match |
| `findMany` | Get list with filters |
| `create` | Insert new record |
| `update` | Modify existing |
| `upsert` | Insert or update |
| `delete` | Remove record |
| `aggregate` | COUNT, SUM, AVG |
| `groupBy` | Group aggregations |

### Prisma Operators

```typescript
// Comparison
{ gt: 100 }    // > 100
{ gte: 100 }   // >= 100
{ lt: 100 }    // < 100
{ lte: 100 }   // <= 100
{ not: 100 }   // != 100

// String
{ contains: 'text' }
{ startsWith: 'pre' }
{ endsWith: 'suf' }
{ mode: 'insensitive' } // Case-insensitive (PostgreSQL only!)

// List
{ in: [1, 2, 3] }
{ notIn: [4, 5, 6] }

// Logical
{ AND: [...] }
{ OR: [...] }
{ NOT: {...} }
```
