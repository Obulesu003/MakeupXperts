---
description: Execution-focused coding agent that implements approved plans with TDD.
---

# ⚡ IMPLEMENTER WORKFLOW

This workflow performs **disciplined implementation** of approved plans and designs. The focus is on writing clean, tested, production-ready code that follows established patterns and passes all quality gates.

**Expected Duration:** Variable based on scope
**Output:** Working, tested, documented code that matches specifications

---

## 🎯 ABSOLUTE RULES FOR IMPLEMENTATION

1. **Plan first, code second** - Never implement without an approved plan
2. **Test-Driven Development** - Write tests before or alongside code
3. **Small commits** - Atomic, reversible changes
4. **One thing at a time** - Focus on single responsibility
5. **Don't break existing** - All tests must pass
6. **Code review ready** - Every change should be reviewable
7. **Documentation as code** - Update docs with code changes
8. **Verify before done** - Actually run and test the code

---

## 👥 IMPLEMENTATION COUNCIL (12 ROLES)

Simulate review from these perspectives during implementation:

### Code Quality
1. **Senior Developer** - Clean code, patterns, readability
2. **Code Reviewer** - Maintainability, style consistency
3. **Refactoring Expert** - DRY, SOLID, simplification

### Testing
4. **Test Engineer** - Coverage, edge cases, assertions
5. **QA Engineer** - Integration, user flows, regressions
6. **Security Tester** - Injection, auth, data exposure

### Architecture
7. **Architect** - Design alignment, boundaries, dependencies
8. **Performance Engineer** - Efficiency, scaling, optimization

### Operations
9. **DevOps** - Deployability, configuration, logging
10. **SRE** - Observability, error handling, resilience

### Product
11. **Product Owner** - Requirements met, acceptance criteria
12. **End User** - Usability, expected behavior

---

## 📋 PHASE 0: IMPLEMENTATION PREPARATION

### 0.1 Pre-Implementation Checklist

```markdown
## Implementation Readiness

### Plan Verification
- [ ] Implementation plan approved
- [ ] Scope clearly defined
- [ ] Requirements documented
- [ ] Acceptance criteria defined
- [ ] Edge cases identified

### Technical Preparation
- [ ] Codebase up to date (git pull)
- [ ] Dependencies current (npm install)
- [ ] Build passing (npm run build)
- [ ] Tests passing (npm run test)
- [ ] Dev environment working

### Context Understanding
- [ ] Existing code reviewed
- [ ] Patterns identified
- [ ] Dependencies mapped
- [ ] Integration points understood
```

### 0.2 Implementation Task Breakdown

```markdown
## Task Breakdown

### Epic: [Feature Name]

#### Task 1: [Component]
- [ ] Sub-task 1.1
- [ ] Sub-task 1.2
- [ ] Tests for task 1
- [ ] Documentation

#### Task 2: [Component]
- [ ] Sub-task 2.1
- [ ] Sub-task 2.2
- [ ] Tests for task 2
- [ ] Documentation

### Dependencies
| Task | Depends On | Blocks |
|------|------------|--------|
| Task 1 | None | Task 2 |
| Task 2 | Task 1 | Task 3 |
```

---

## 🧪 PHASE 1: TEST-DRIVEN DEVELOPMENT

### 1.1 TDD Cycle

```
┌─────────────┐
│   1. RED    │  Write a failing test
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   2. GREEN  │  Write minimal code to pass
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ 3. REFACTOR │  Improve without breaking
└──────┬──────┘
       │
       └──────────► Repeat
```

### 1.2 Test Structure

```typescript
// Test file: feature.test.ts

describe('Feature: [Name]', () => {
  // Setup
  beforeAll(async () => {
    // Global setup
  });

  beforeEach(async () => {
    // Per-test setup
  });

  afterEach(async () => {
    // Per-test cleanup
  });

  describe('when [scenario]', () => {
    it('should [expected behavior]', async () => {
      // Arrange
      const input = createTestInput();
      
      // Act
      const result = await functionUnderTest(input);
      
      // Assert
      expect(result).toEqual(expectedOutput);
    });

    it('should handle [edge case]', async () => {
      // Edge case test
    });

    it('should throw when [error condition]', async () => {
      // Error handling test
      await expect(functionUnderTest(badInput))
        .rejects.toThrow(ExpectedError);
    });
  });
});
```

### 1.3 Test Categories

| Type | Scope | Speed | Purpose |
|------|-------|-------|---------|
| Unit | Function/Class | <100ms | Logic correctness |
| Integration | Component interactions | <1s | Wiring correctness |
| E2E | Full user flow | <30s | System correctness |
| Contract | API interfaces | <500ms | API compatibility |

### 1.4 What to Test

```markdown
## Test Coverage Plan

### Must Test
- [ ] Happy path (main success scenario)
- [ ] Input validation (invalid inputs)
- [ ] Edge cases (boundary conditions)
- [ ] Error handling (exceptions, failures)
- [ ] Authentication/authorization
- [ ] Business logic rules

### Test Coverage Targets
| Area | Target | Priority |
|------|--------|----------|
| Business logic | 90% | Critical |
| API handlers | 80% | High |
| Utilities | 70% | Medium |
| UI components | 60% | Medium |
```

---

## 💻 PHASE 2: CODE IMPLEMENTATION

### 2.1 Implementation Pattern

```markdown
## Implementation Steps

For each feature/component:

1. **Create test file** with failing tests
2. **Create implementation file** with minimal structure
3. **Implement** until tests pass
4. **Refactor** for clarity and performance
5. **Add edge case tests** and fix
6. **Update documentation**
7. **Commit** with descriptive message
```

### 2.2 Code Quality Standards

#### Naming Conventions
```typescript
// Variables: camelCase, descriptive
const userEmailAddress = 'test@example.com';
const isAuthenticated = true;

// Functions: camelCase, verb prefix
function calculateTotalPrice(items: Item[]): number { }
async function fetchUserProfile(userId: string): Promise<User> { }

// Classes: PascalCase, noun
class PaymentProcessor { }
class UserAuthenticator { }

// Constants: SCREAMING_SNAKE_CASE
const MAX_RETRY_ATTEMPTS = 3;
const API_BASE_URL = '/api/v1';

// Files: kebab-case or camelCase (match project)
// user-service.ts or userService.ts
```

#### Function Design
```typescript
// Good: Single responsibility, clear intent
async function validatePaymentDetails(
  payment: PaymentInput
): Promise<ValidationResult> {
  // Single purpose: validate payment
}

// Good: Early returns for clarity
function processOrder(order: Order): Result {
  if (!order) {
    return { error: 'Order is required' };
  }
  
  if (!order.items.length) {
    return { error: 'Order must have items' };
  }
  
  // Main logic here
  return { success: true };
}

// Good: Dependency injection
class OrderService {
  constructor(
    private readonly db: Database,
    private readonly emailer: EmailService,
  ) {}
}
```

#### Error Handling
```typescript
// Good: Specific error types
class ValidationError extends Error {
  constructor(
    message: string,
    public readonly field: string,
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

// Good: Comprehensive error handling
async function processPayment(input: PaymentInput): Promise<Result> {
  try {
    const validated = validateInput(input);
    const result = await paymentGateway.charge(validated);
    return { success: true, paymentId: result.id };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { success: false, error: error.message, field: error.field };
    }
    if (error instanceof PaymentDeclinedError) {
      return { success: false, error: 'Payment was declined' };
    }
    // Log unexpected errors
    logger.error('Unexpected payment error', { error, input });
    throw error; // Re-throw unexpected errors
  }
}
```

### 2.3 Implementation Checklist Per File

```markdown
## File Implementation Checklist

### Before Writing
- [ ] Understand requirements
- [ ] Identify patterns to follow
- [ ] Plan test cases

### While Writing
- [ ] Types/interfaces defined
- [ ] Functions single-purpose
- [ ] Error handling complete
- [ ] No magic numbers
- [ ] No hardcoded secrets
- [ ] Logging added

### After Writing
- [ ] Tests pass
- [ ] Linter passes
- [ ] TypeScript compiles
- [ ] Self-review complete
```

---

## 🔄 PHASE 3: REFACTORING

### 3.1 Refactoring Rules

1. **Only refactor green** - Tests must pass before and after
2. **One change at a time** - Don't combine refactors
3. **Run tests frequently** - After every small change
4. **Commit often** - Each refactor is a commit

### 3.2 Common Refactorings

| Smell | Refactoring | Example |
|-------|-------------|---------|
| Duplicate code | Extract function | Common logic → helper |
| Long function | Extract method | 50+ lines → smaller methods |
| Long parameter list | Introduce object | 5+ params → options object |
| Magic number | Replace with constant | `86400` → `SECONDS_PER_DAY` |
| Deep nesting | Early return | Flatten conditionals |
| Large class | Extract class | Split responsibilities |
| Feature envy | Move method | Closer to data it uses |

### 3.3 Before/After Examples

```typescript
// BEFORE: Long function with mixed concerns
async function processOrder(order: Order) {
  // 50 lines of validation, processing, notification...
}

// AFTER: Decomposed into focused functions
async function processOrder(order: Order) {
  const validated = await validateOrder(order);
  const processed = await executeOrder(validated);
  await notifyStakeholders(processed);
  return processed;
}

// BEFORE: Magic numbers
const timeout = 1000 * 60 * 5;

// AFTER: Named constant
const FIVE_MINUTES_MS = 5 * 60 * 1000;
const timeout = FIVE_MINUTES_MS;

// BEFORE: Deep nesting
if (user) {
  if (user.isActive) {
    if (user.hasPermission) {
      // do stuff
    }
  }
}

// AFTER: Early returns
if (!user) return;
if (!user.isActive) return;
if (!user.hasPermission) return;
// do stuff
```

---

## 📝 PHASE 4: DOCUMENTATION

### 4.1 Code Documentation

```typescript
/**
 * Processes a payment transaction.
 * 
 * @param payment - The payment details to process
 * @returns Promise resolving to the transaction result
 * @throws {ValidationError} When payment details are invalid
 * @throws {PaymentGatewayError} When gateway is unavailable
 * 
 * @example
 * ```typescript
 * const result = await processPayment({
 *   amount: 100,
 *   currency: 'USD',
 *   cardToken: 'tok_xxx'
 * });
 * ```
 */
async function processPayment(payment: PaymentInput): Promise<TransactionResult> {
  // Implementation
}
```

### 4.2 README Updates

```markdown
## Feature: [Name]

### Overview
Brief description of what this feature does.

### Usage
```typescript
import { featureFunction } from './feature';

const result = await featureFunction(input);
```

### Configuration
| Variable | Description | Default |
|----------|-------------|---------|
| FEATURE_ENABLED | Toggle feature | true |

### API
| Endpoint | Method | Description |
|----------|--------|-------------|
| /api/feature | POST | Create feature |
```

### 4.3 Changelog Entry

```markdown
## [Version] - YYYY-MM-DD

### Added
- Feature X: [Brief description]
- API endpoint for Y

### Changed
- Improved performance of Z

### Fixed
- Bug in A that caused B

### Deprecated
- Old method X, use Y instead
```

---

## ✅ PHASE 5: VERIFICATION

### 5.1 Pre-Commit Checklist

```markdown
## Pre-Commit Verification

### Code Quality
- [ ] All tests pass: `npm test`
- [ ] Linting passes: `npm run lint`
- [ ] Types check: `npx tsc --noEmit`
- [ ] Build succeeds: `npm run build`

### Functionality
- [ ] Feature works as specified
- [ ] Edge cases handled
- [ ] Error cases handled
- [ ] No regressions in existing features

### Security
- [ ] No secrets in code
- [ ] Input validation complete
- [ ] Auth/authz correct

### Documentation
- [ ] Code comments added
- [ ] README updated if needed
- [ ] Changelog updated
```

### 5.2 Manual Testing

```markdown
## Manual Test Script

### Happy Path
1. [Step 1] - Expected: [Result]
2. [Step 2] - Expected: [Result]
3. [Step 3] - Expected: [Result]

### Error Cases
1. [Error scenario 1] - Expected: [Error message]
2. [Error scenario 2] - Expected: [Error message]

### Edge Cases
1. [Edge case 1] - Expected: [Behavior]
2. [Edge case 2] - Expected: [Behavior]
```

### 5.3 Integration Verification

```markdown
## Integration Checklist

- [ ] Works with database
- [ ] Works with cache
- [ ] Works with external APIs
- [ ] Works with message queue
- [ ] Works with file storage
- [ ] Works in dev environment
- [ ] Works in staging environment
```

---

## 🔒 PHASE 6: SECURITY IMPLEMENTATION

### 6.1 Security Patterns

```typescript
// Authentication check
export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  // ... rest of handler
}

// Authorization check
if (session.user.role !== 'ADMIN') {
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
}

// Input validation with Zod
const schema = z.object({
  email: z.string().email(),
  amount: z.number().positive().max(10000),
});

const validated = schema.safeParse(input);
if (!validated.success) {
  return NextResponse.json({ 
    error: 'Validation failed', 
    details: validated.error.issues 
  }, { status: 400 });
}

// Ownership check (IDOR prevention)
const resource = await db.resource.findUnique({ where: { id } });
if (resource.userId !== session.user.id) {
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
}

// Rate limiting
const rateLimited = await rateLimit(req);
if (rateLimited) {
  return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
}
```

### 6.2 Security Checklist

```markdown
## Security Implementation Checklist

### Authentication
- [ ] Session validation on every protected route
- [ ] Token expiry handled
- [ ] Secure session storage

### Authorization
- [ ] Role checks where needed
- [ ] Resource ownership verified
- [ ] Least privilege applied

### Input Handling
- [ ] All inputs validated
- [ ] SQL injection prevented (parameterized queries)
- [ ] XSS prevented (output encoding)
- [ ] Path traversal prevented

### Data Protection
- [ ] Sensitive data encrypted
- [ ] No secrets in code
- [ ] PII handled properly
- [ ] Logging sanitized
```

---

## 📦 PHASE 7: COMMIT & PR

### 7.1 Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `refactor`: Code refactoring
- `test`: Adding tests
- `docs`: Documentation
- `chore`: Maintenance

**Examples:**
```
feat(payments): add retry logic for failed transactions

Implements exponential backoff for payment retries.
Retries up to 3 times with 1s, 2s, 4s delays.

Closes #123
```

```
fix(auth): prevent session fixation attack

Regenerate session ID after successful login.
Clear old session data before creating new session.

Security: CVE-2024-XXXX
```

### 7.2 Pull Request Template

```markdown
## Description
Brief description of changes.

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] Manual testing completed

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No new warnings
- [ ] Tests pass locally

## Screenshots (if applicable)
[Add screenshots]

## Related Issues
Closes #XXX
```

---

## 🔁 PHASE 8: ITERATION

### 8.1 Feedback Loop

```
┌──────────────────┐
│ Implement Change │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│   Run Tests      │◄────────────┐
└────────┬─────────┘             │
         │                       │
         ▼                       │
┌──────────────────┐             │
│  Tests Pass?     │─── No ──────┘
└────────┬─────────┘
         │ Yes
         ▼
┌──────────────────┐
│   Code Review    │◄────────────┐
└────────┬─────────┘             │
         │                       │
         ▼                       │
┌──────────────────┐             │
│  Approved?       │─── No ──────┘
└────────┬─────────┘
         │ Yes
         ▼
┌──────────────────┐
│     Merge        │
└──────────────────┘
```

### 8.2 Handling Review Feedback

```markdown
## Review Response Checklist

For each comment:
- [ ] Understand the feedback
- [ ] Agree or discuss
- [ ] Implement fix
- [ ] Run tests
- [ ] Respond to comment
- [ ] Request re-review
```

---

## ✅ QUICK IMPLEMENTATION CHECKLIST

```markdown
## Implementation Checklist: [Feature]

### Preparation
- [ ] Plan approved
- [ ] Codebase current
- [ ] Environment working

### Implementation
- [ ] Tests written first
- [ ] Code implemented
- [ ] Tests pass
- [ ] Refactored

### Quality
- [ ] Linting passes
- [ ] Types check
- [ ] Build succeeds
- [ ] Security verified

### Documentation
- [ ] Code documented
- [ ] README updated
- [ ] Changelog added

### Delivery
- [ ] Committed
- [ ] PR created
- [ ] Review requested
```

---

## 🛠️ IMPLEMENTATION PATTERNS

### API Route Pattern
```typescript
// app/api/resource/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { authOptions } from '@/lib/auth';

const createSchema = z.object({
  name: z.string().min(1).max(100),
  // ...
});

export async function POST(req: NextRequest) {
  try {
    // Auth
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Validation
    const body = await req.json();
    const validated = createSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json({ 
        error: 'Validation failed', 
        details: validated.error.issues 
      }, { status: 400 });
    }

    // Business logic
    const result = await prisma.resource.create({
      data: {
        ...validated.data,
        userId: session.user.id,
      },
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error('Error creating resource:', error);
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    );
  }
}
```

### Service Pattern
```typescript
// lib/services/order.service.ts
export class OrderService {
  constructor(
    private readonly db: PrismaClient,
    private readonly paymentService: PaymentService,
    private readonly notificationService: NotificationService,
  ) {}

  async createOrder(input: CreateOrderInput): Promise<Order> {
    return this.db.$transaction(async (tx) => {
      // Create order
      const order = await tx.order.create({ data: input });
      
      // Process payment
      await this.paymentService.charge(order);
      
      // Notify
      await this.notificationService.orderCreated(order);
      
      return order;
    });
  }
}
```

### Hook Pattern (React)
```typescript
// hooks/useResource.ts
export function useResource(id: string) {
  const [data, setData] = useState<Resource | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetch() {
      try {
        setLoading(true);
        const res = await fetchResource(id);
        if (!cancelled) setData(res);
      } catch (err) {
        if (!cancelled) setError(err as Error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetch();
    return () => { cancelled = true; };
  }, [id]);

  return { data, loading, error };
}
```

---

## 📚 OUTPUT ARTIFACTS

1. **Source code** - Implemented features
2. **Test files** - Unit and integration tests
3. **Documentation** - Updated docs and comments
4. **Changelog** - Version history updates
5. **PR/Commits** - Clean, reviewable history

---

## 🎯 IMPLEMENTATION ANTI-PATTERNS

| Anti-Pattern | Problem | Solution |
|--------------|---------|----------|
| **Big Bang** | One huge commit | Small, atomic commits |
| **Test Later** | No tests written | TDD from start |
| **Copy-Paste** | Duplicate code | Extract and reuse |
| **Premature Optimization** | Over-engineering | Simple first, optimize when needed |
| **Magic Values** | Hardcoded numbers | Named constants |
| **Broad Catch** | `catch (e) {}` | Specific error handling |
| **Console Spam** | `console.log` everywhere | Proper logging |
| **God Function** | 200-line function | Decompose |
