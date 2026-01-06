# ⚡ Performance Optimization Skill

Comprehensive performance patterns for building fast, efficient applications.

---

## Performance Metrics

### Core Web Vitals

| Metric | Target | Description |
|--------|--------|-------------|
| **LCP** (Largest Contentful Paint) | < 2.5s | Main content loaded |
| **FID** (First Input Delay) | < 100ms | Time to interactivity |
| **CLS** (Cumulative Layout Shift) | < 0.1 | Visual stability |
| **TTFB** (Time to First Byte) | < 600ms | Server response time |
| **FCP** (First Contentful Paint) | < 1.8s | First paint |

### Backend Metrics

| Metric | Target | Description |
|--------|--------|-------------|
| p50 Latency | < 100ms | Median response time |
| p95 Latency | < 500ms | 95th percentile |
| p99 Latency | < 1s | 99th percentile |
| Error Rate | < 0.1% | Failed requests |
| Throughput | Varies | Requests/second |

---

## Database Optimization

### N+1 Query Detection

```typescript
// ❌ BAD - N+1 Query (1 + N queries)
const users = await prisma.user.findMany(); // 1 query
for (const user of users) {
  const orders = await prisma.order.findMany({ // N queries!
    where: { userId: user.id }
  });
}

// ✅ GOOD - Include relation (1 query)
const users = await prisma.user.findMany({
  include: { orders: true }
});

// ✅ GOOD - Batch query (2 queries)
const users = await prisma.user.findMany();
const userIds = users.map(u => u.id);
const orders = await prisma.order.findMany({
  where: { userId: { in: userIds } }
});
```

### Query Optimization

```typescript
// ❌ BAD - Fetching all columns
const users = await prisma.user.findMany();

// ✅ GOOD - Select only needed fields
const users = await prisma.user.findMany({
  select: {
    id: true,
    name: true,
    email: true,
  },
});

// ❌ BAD - Unbounded query
const allOrders = await prisma.order.findMany();

// ✅ GOOD - Always paginate
const orders = await prisma.order.findMany({
  take: 20,
  skip: 0,
  orderBy: { createdAt: 'desc' },
});

// ✅ GOOD - Use cursor pagination for large datasets
const orders = await prisma.order.findMany({
  take: 20,
  cursor: { id: lastOrderId },
  skip: 1,
});
```

### Index Usage

```sql
-- Check if query uses index
EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = '123';

-- ✅ Good: "Index Scan using idx_orders_user_id"
-- ❌ Bad: "Seq Scan on orders"

-- Create index for common queries
CREATE INDEX idx_orders_user_status ON orders(user_id, status);
CREATE INDEX idx_orders_created ON orders(created_at DESC);
```

---

## Caching Strategies

### Redis Caching Pattern

```typescript
import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

interface CacheOptions {
  ttl?: number; // Seconds
  staleWhileRevalidate?: number;
}

async function cachedQuery<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: CacheOptions = {}
): Promise<T> {
  const { ttl = 300, staleWhileRevalidate = 60 } = options;
  
  // Try cache first
  const cached = await redis.get<{ data: T; timestamp: number }>(key);
  
  if (cached) {
    const age = Date.now() - cached.timestamp;
    const maxAge = ttl * 1000;
    const staleAge = (ttl + staleWhileRevalidate) * 1000;
    
    if (age < maxAge) {
      // Fresh - return cached
      return cached.data;
    }
    
    if (age < staleAge) {
      // Stale - return cached but revalidate in background
      revalidateInBackground(key, fetcher, ttl);
      return cached.data;
    }
  }
  
  // Cache miss or expired - fetch fresh
  const data = await fetcher();
  await redis.set(key, { data, timestamp: Date.now() }, { ex: ttl + staleWhileRevalidate });
  return data;
}

// Usage
const user = await cachedQuery(
  `user:${userId}`,
  () => prisma.user.findUnique({ where: { id: userId } }),
  { ttl: 300, staleWhileRevalidate: 60 }
);
```

### Cache Invalidation

```typescript
// Pattern 1: After write, invalidate
async function updateUser(id: string, data: UpdateUserInput) {
  const user = await prisma.user.update({ where: { id }, data });
  await redis.del(`user:${id}`);
  return user;
}

// Pattern 2: Write-through cache
async function updateUserWriteThrough(id: string, data: UpdateUserInput) {
  const user = await prisma.user.update({ where: { id }, data });
  await redis.set(`user:${id}`, { data: user, timestamp: Date.now() }, { ex: 300 });
  return user;
}

// Pattern 3: Versioned cache keys
const version = await redis.incr('user_cache_version');
const cacheKey = `user:${id}:v${version}`;
```

---

## React Performance

### Component Optimization

```tsx
import { memo, useMemo, useCallback } from 'react';

// ❌ BAD - Re-renders on every parent render
function ExpensiveList({ items, onSelect }) {
  return (
    <ul>
      {items.map(item => (
        <li key={item.id} onClick={() => onSelect(item)}>
          {expensiveTransform(item)}
        </li>
      ))}
    </ul>
  );
}

// ✅ GOOD - Memoized component
const ExpensiveList = memo(function ExpensiveList({ items, onSelect }) {
  // Memoize expensive computation
  const transformedItems = useMemo(
    () => items.map(expensiveTransform),
    [items]
  );
  
  // Memoize callbacks
  const handleSelect = useCallback(
    (item) => onSelect(item),
    [onSelect]
  );
  
  return (
    <ul>
      {transformedItems.map(item => (
        <ListItem key={item.id} item={item} onSelect={handleSelect} />
      ))}
    </ul>
  );
});

// Memoize list items too
const ListItem = memo(function ListItem({ item, onSelect }) {
  return <li onClick={() => onSelect(item)}>{item.name}</li>;
});
```

### Code Splitting

```tsx
import dynamic from 'next/dynamic';

// ❌ BAD - Loads heavy component immediately
import HeavyEditor from '@/components/HeavyEditor';

// ✅ GOOD - Lazy load
const HeavyEditor = dynamic(() => import('@/components/HeavyEditor'), {
  loading: () => <Skeleton />,
  ssr: false, // Skip SSR for client-only components
});

// ✅ GOOD - Route-level code splitting (automatic in Next.js)
// app/dashboard/page.tsx loads separately from app/login/page.tsx
```

### Image Optimization

```tsx
import Image from 'next/image';

// ❌ BAD - Unoptimized
<img src="/hero.jpg" />

// ✅ GOOD - Optimized
<Image
  src="/hero.jpg"
  alt="Hero image"
  width={1200}
  height={600}
  priority // For above-the-fold images
  placeholder="blur"
  blurDataURL="data:image/jpeg;base64,..."
/>

// For responsive images
<Image
  src="/hero.jpg"
  alt="Hero"
  fill
  sizes="(max-width: 768px) 100vw, 50vw"
  style={{ objectFit: 'cover' }}
/>
```

---

## API Optimization

### Response Compression

```typescript
// next.config.js
module.exports = {
  compress: true, // Enable gzip compression
};
```

### Pagination Patterns

```typescript
// Offset pagination (simple, less efficient)
async function getOrdersOffset(page: number, limit: number) {
  return prisma.order.findMany({
    skip: (page - 1) * limit,
    take: limit,
  });
}

// Cursor pagination (efficient for large datasets)
async function getOrdersCursor(cursor: string | null, limit: number) {
  return prisma.order.findMany({
    take: limit + 1, // Extra to check for more
    ...(cursor && {
      cursor: { id: cursor },
      skip: 1,
    }),
  });
}
```

### Batch Processing

```typescript
// ❌ BAD - Process one by one
for (const userId of userIds) {
  await sendEmail(userId);
}

// ✅ GOOD - Batch processing
async function processBatch<T, R>(
  items: T[],
  processor: (item: T) => Promise<R>,
  batchSize = 10
): Promise<R[]> {
  const results: R[] = [];
  
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const batchResults = await Promise.all(batch.map(processor));
    results.push(...batchResults);
  }
  
  return results;
}

// Usage
await processBatch(userIds, sendEmail, 10);
```

---

## Async Patterns

### Background Jobs

```typescript
// Don't wait for non-critical operations
export async function POST(req: NextRequest) {
  const order = await createOrder(data);
  
  // ❌ BAD - User waits for email
  await sendOrderConfirmation(order);
  
  // ✅ GOOD - Fire and forget (with error handling)
  sendOrderConfirmation(order).catch(console.error);
  
  // ✅ BETTER - Queue for processing
  await queue.add('send-email', { orderId: order.id });
  
  return NextResponse.json(order, { status: 201 });
}
```

### Parallel Execution

```typescript
// ❌ BAD - Sequential
const user = await getUser(id);
const orders = await getOrders(id);
const reviews = await getReviews(id);

// ✅ GOOD - Parallel
const [user, orders, reviews] = await Promise.all([
  getUser(id),
  getOrders(id),
  getReviews(id),
]);

// ✅ GOOD - Parallel with error handling
const results = await Promise.allSettled([
  getUser(id),
  getOrders(id),
  getReviews(id),
]);

const user = results[0].status === 'fulfilled' ? results[0].value : null;
```

---

## Monitoring & Profiling

### Performance Logging

```typescript
async function withTiming<T>(
  name: string,
  fn: () => Promise<T>
): Promise<T> {
  const start = performance.now();
  try {
    return await fn();
  } finally {
    const duration = performance.now() - start;
    console.log(`[PERF] ${name}: ${duration.toFixed(2)}ms`);
    
    // Alert on slow operations
    if (duration > 1000) {
      console.warn(`[SLOW] ${name} took ${duration.toFixed(0)}ms`);
    }
  }
}

// Usage
const user = await withTiming('getUser', () => prisma.user.findUnique({ where: { id } }));
```

### Database Query Logging (Dev)

```typescript
// prisma/client.ts
const prisma = new PrismaClient({
  log: [
    { emit: 'event', level: 'query' },
  ],
});

prisma.$on('query', (e) => {
  if (e.duration > 100) {
    console.warn(`Slow query (${e.duration}ms):`, e.query);
  }
});
```

---

## Quick Performance Checklist

### Database
- [ ] No N+1 queries
- [ ] Queries are paginated
- [ ] Proper indexes exist
- [ ] Only needed columns selected
- [ ] Connection pooling configured

### Frontend
- [ ] Images optimized (next/image)
- [ ] Code splitting enabled
- [ ] Components memoized where needed
- [ ] No unnecessary re-renders
- [ ] Bundle size analyzed

### API
- [ ] Response compression enabled
- [ ] Caching implemented
- [ ] Background processing for slow ops
- [ ] Parallel queries where possible
- [ ] Rate limiting in place

### Infrastructure
- [ ] CDN for static assets
- [ ] Database in same region
- [ ] Connection pooling
- [ ] Monitoring and alerting
