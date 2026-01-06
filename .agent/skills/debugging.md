# 🐛 Debugging Skill

Comprehensive debugging patterns and techniques for efficient problem resolution.

---

## Debugging Mindset

### The Scientific Method

```
1. OBSERVE    → What is the actual behavior?
2. HYPOTHESIZE → What could cause this?
3. PREDICT   → If hypothesis is correct, what should happen when...?
4. TEST      → Run experiment to validate
5. ANALYZE   → Was prediction correct?
6. REPEAT    → Refine hypothesis or form new one
```

### Root Cause Questions

1. **When** did it start? What changed?
2. **Where** does it happen? All environments?
3. **How often**? Always or intermittent?
4. **Who** is affected? All users or specific?
5. **What** is the exact error?

---

## Error Investigation

### Stack Trace Analysis

```typescript
// Error stack example
Error: User not found
    at UserService.findUser (src/services/user.ts:45)
    at OrderService.createOrder (src/services/order.ts:23)
    at POST (src/app/api/orders/route.ts:15)
    
// Reading: Bottom to top = call flow
// Focus: Your code, not library internals
// Key info: File, line number, function name
```

### Error Categorization

| Type | Symptoms | Common Causes |
|------|----------|---------------|
| **Syntax** | Won't compile | Typos, missing brackets |
| **Runtime** | Crashes during execution | Null refs, type errors |
| **Logic** | Wrong output | Wrong algorithm, off-by-one |
| **Async** | Inconsistent behavior | Race conditions, timing |
| **Integration** | Fails with external | API changes, network |

---

## Console Debugging

### Strategic Logging

```typescript
// ❌ BAD - Unhelpful
console.log('here');
console.log(data);

// ✅ GOOD - Contextual
console.log('[UserService.create] Input:', { email, name });
console.log('[UserService.create] DB result:', result);
console.log('[UserService.create] Returning:', user);

// ✅ BETTER - Structured debugging
const debug = (context: string, data: unknown) => {
  if (process.env.DEBUG) {
    console.log(JSON.stringify({ 
      timestamp: new Date().toISOString(),
      context, 
      data 
    }, null, 2));
  }
};

debug('UserService.create.input', { email, name });
```

### Console Methods

```typescript
console.log('Info message');
console.warn('Warning message');   // Yellow
console.error('Error message');    // Red
console.table([{a: 1}, {a: 2}]);  // Table format
console.group('Group');            // Start group
console.groupEnd();                // End group
console.time('operation');         // Start timer
console.timeEnd('operation');      // End timer + print duration
console.trace('Stack trace here'); // Print stack trace
console.assert(x > 0, 'x should be positive'); // Conditional log
```

---

## Debugging Async Issues

### Promise Debugging

```typescript
// Add catch to every promise chain
fetchData()
  .then(process)
  .then(save)
  .catch(error => {
    console.error('Pipeline failed:', error);
    console.error('Stack:', error.stack);
  });

// Async/await with detailed errors
async function processOrder(id: string) {
  console.log(`[processOrder] Starting: ${id}`);
  
  try {
    console.log('[processOrder] Fetching order...');
    const order = await fetchOrder(id);
    console.log('[processOrder] Order fetched:', order.status);
    
    console.log('[processOrder] Processing payment...');
    const payment = await processPayment(order);
    console.log('[processOrder] Payment result:', payment.success);
    
    return { order, payment };
  } catch (error) {
    console.error(`[processOrder] Failed at step`, error.message);
    console.error('[processOrder] Stack:', error.stack);
    throw error;
  }
}
```

### Race Condition Detection

```typescript
// Add logging to identify race conditions
let operationCount = 0;

async function updateBalance(userId: string, amount: number) {
  const opId = ++operationCount;
  console.log(`[Balance${opId}] START: user=${userId}, amount=${amount}`);
  
  const before = await getBalance(userId);
  console.log(`[Balance${opId}] BEFORE: ${before}`);
  
  await updateBalance(userId, before + amount);
  
  const after = await getBalance(userId);
  console.log(`[Balance${opId}] AFTER: ${after}`);
  console.log(`[Balance${opId}] END`);
}

// If operations interleave, you'll see:
// [Balance1] START
// [Balance2] START     ← Race!
// [Balance1] BEFORE: 100
// [Balance2] BEFORE: 100  ← Same value = problem
```

---

## Database Debugging

### Query Logging

```typescript
// Enable Prisma query logging
const prisma = new PrismaClient({
  log: [
    { emit: 'stdout', level: 'query' },
    { emit: 'stdout', level: 'error' },
  ],
});

// Or event-based
prisma.$on('query', (e) => {
  console.log('Query:', e.query);
  console.log('Params:', e.params);
  console.log('Duration:', `${e.duration}ms`);
});
```

### Raw Query Testing

```typescript
// Test query directly
const result = await prisma.$queryRaw`
  SELECT * FROM users WHERE email = ${email}
`;
console.log('Raw result:', result);

// Check what Prisma generates
const users = await prisma.user.findMany({
  where: { email: { contains: 'test' } }
});
// Check logs for actual SQL
```

---

## Network Debugging

### API Request Logging

```typescript
// Fetch wrapper with logging
async function fetchWithLog(url: string, options?: RequestInit) {
  const startTime = Date.now();
  console.log(`[HTTP] ${options?.method ?? 'GET'} ${url}`);
  
  try {
    const response = await fetch(url, options);
    const duration = Date.now() - startTime;
    
    console.log(`[HTTP] ${response.status} ${url} (${duration}ms)`);
    
    if (!response.ok) {
      const body = await response.text();
      console.error('[HTTP] Error body:', body);
    }
    
    return response;
  } catch (error) {
    console.error(`[HTTP] Network error: ${url}`, error);
    throw error;
  }
}
```

### Request/Response Inspection

```typescript
// Next.js API route debugging
export async function POST(req: NextRequest) {
  // Log incoming request
  console.log('[API] Headers:', Object.fromEntries(req.headers));
  
  const body = await req.json();
  console.log('[API] Body:', JSON.stringify(body, null, 2));
  
  // ... processing ...
  
  console.log('[API] Response:', JSON.stringify(result));
  return NextResponse.json(result);
}
```

---

## Browser DevTools

### Sources Panel

```javascript
// Breakpoints in code
debugger; // Pauses execution here

// Conditional breakpoints (in DevTools)
// Right-click line → "Add conditional breakpoint"
// Condition: user.role === 'ADMIN'
```

### Network Panel

```
1. Open DevTools → Network tab
2. Enable "Preserve log"
3. Filter by XHR/Fetch
4. Click request to see:
   - Headers (request + response)
   - Payload (sent data)
   - Response (received data)
   - Timing (performance)
```

### React DevTools

```
1. Install React DevTools extension
2. Components tab:
   - Inspect component tree
   - View/edit props and state
   - Track renders (highlight updates)
3. Profiler tab:
   - Record and analyze renders
   - Find performance bottlenecks
```

---

## Common Bug Patterns

### Null/Undefined Errors

```typescript
// ❌ Problem
const name = user.profile.name; // Error if user or profile is null

// ✅ Solution 1: Optional chaining
const name = user?.profile?.name;

// ✅ Solution 2: Nullish coalescing
const name = user?.profile?.name ?? 'Unknown';

// ✅ Solution 3: Early return
if (!user?.profile) {
  return { error: 'Profile not found' };
}
const name = user.profile.name;
```

### Off-by-One Errors

```typescript
// ❌ Problem: Array index out of bounds
for (let i = 0; i <= arr.length; i++) { // <= should be <
  console.log(arr[i]); // undefined on last iteration
}

// ✅ Solution
for (let i = 0; i < arr.length; i++) {
  console.log(arr[i]);
}

// ✅ Better: Use forEach or for...of
arr.forEach(item => console.log(item));
for (const item of arr) console.log(item);
```

### Closure Issues

```typescript
// ❌ Problem: All callbacks reference same i
for (var i = 0; i < 5; i++) {
  setTimeout(() => console.log(i), 100); // Prints 5 five times
}

// ✅ Solution 1: Use let
for (let i = 0; i < 5; i++) {
  setTimeout(() => console.log(i), 100); // Prints 0, 1, 2, 3, 4
}

// ✅ Solution 2: IIFE
for (var i = 0; i < 5; i++) {
  ((j) => setTimeout(() => console.log(j), 100))(i);
}
```

### Stale Closure in React

```tsx
// ❌ Problem: count is stale in timeout
function Counter() {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    const id = setInterval(() => {
      console.log(count); // Always 0!
      setCount(count + 1); // Always sets to 1
    }, 1000);
    return () => clearInterval(id);
  }, []); // Empty deps = stale closure
}

// ✅ Solution: Use functional update
useEffect(() => {
  const id = setInterval(() => {
    setCount(c => c + 1); // Uses current value
  }, 1000);
  return () => clearInterval(id);
}, []);
```

---

## Debugging Checklist

### Initial Assessment
- [ ] What is the exact error message?
- [ ] What are the steps to reproduce?
- [ ] Does it happen in all environments?
- [ ] What recently changed?

### Investigation
- [ ] Check logs for errors
- [ ] Verify input data
- [ ] Trace execution flow
- [ ] Check database state
- [ ] Verify API responses

### Resolution
- [ ] Identify root cause (not just symptom)
- [ ] Write failing test first
- [ ] Fix the issue
- [ ] Verify test passes
- [ ] Check for similar issues elsewhere

---

## Quick Commands

```bash
# Check logs
tail -f logs/app.log

# Test API endpoint
curl -X POST http://localhost:3000/api/test \
  -H "Content-Type: application/json" \
  -d '{"key": "value"}'

# Check database
npx prisma studio

# Run with debug logging
DEBUG=* npm run dev
```
