# 🧪 Testing Patterns Skill

Comprehensive testing reference for writing robust, maintainable tests.

---

## Test Pyramid

```
             /\
            /  \         E2E Tests (5-10%)
           /    \        - Full user journeys
          /──────\       
         /        \      Integration Tests (20-30%)
        /          \     - API, DB, services
       /────────────\    
      /              \   Unit Tests (60-70%)
     /                \  - Functions, logic
    /──────────────────\
```

| Level | Speed | Scope | Mocking | When to Use |
|-------|-------|-------|---------|-------------|
| Unit | <10ms | Single function | Heavy | Pure logic |
| Integration | <1s | Component interactions | Minimal | API, DB |
| E2E | <30s | Full user flow | None | Critical paths |

---

## TDD Workflow

```
┌─────────────────────────────────────────┐
│           TDD CYCLE                     │
│                                         │
│   ┌─────────┐                           │
│   │  RED    │ 1. Write failing test     │
│   │         │    - Test the interface   │
│   └────┬────┘    - Expect failure       │
│        │                                │
│        ▼                                │
│   ┌─────────┐                           │
│   │ GREEN   │ 2. Make it pass           │
│   │         │    - Minimal code only    │
│   └────┬────┘    - No optimization      │
│        │                                │
│        ▼                                │
│   ┌─────────┐                           │
│   │REFACTOR │ 3. Improve code           │
│   │         │    - DRY, clean up        │
│   └────┬────┘    - Tests stay green     │
│        │                                │
│        └──────────► Repeat              │
│                                         │
└─────────────────────────────────────────┘
```

---

## Test Anatomy (AAA Pattern)

```typescript
describe('OrderService', () => {
  describe('calculateTotal', () => {
    it('should apply percentage discount correctly', () => {
      // ============ ARRANGE ============
      // Setup test data, mocks, initial state
      const items = [
        { name: 'Widget', price: 100, quantity: 2 },
        { name: 'Gadget', price: 50, quantity: 1 },
      ];
      const discount = { type: 'PERCENTAGE', value: 10 }; // 10% off

      // ============ ACT ============
      // Execute the code under test
      const result = orderService.calculateTotal(items, discount);

      // ============ ASSERT ============
      // Verify the outcome
      expect(result.subtotal).toBe(250);
      expect(result.discount).toBe(25);
      expect(result.total).toBe(225);
    });
  });
});
```

---

## Unit Test Patterns

### Testing Pure Functions
```typescript
// Function under test
function calculateDiscount(price: number, percentage: number): number {
  if (percentage < 0 || percentage > 100) throw new Error('Invalid percentage');
  return price * (percentage / 100);
}

// Tests
describe('calculateDiscount', () => {
  // Happy path
  it('should calculate 10% discount on $100', () => {
    expect(calculateDiscount(100, 10)).toBe(10);
  });

  // Edge cases
  it('should return 0 for 0% discount', () => {
    expect(calculateDiscount(100, 0)).toBe(0);
  });

  it('should return full amount for 100% discount', () => {
    expect(calculateDiscount(100, 100)).toBe(100);
  });

  // Error cases
  it('should throw for negative percentage', () => {
    expect(() => calculateDiscount(100, -10)).toThrow('Invalid percentage');
  });

  it('should throw for percentage over 100', () => {
    expect(() => calculateDiscount(100, 150)).toThrow('Invalid percentage');
  });

  // Precision
  it('should handle decimal results', () => {
    expect(calculateDiscount(99.99, 15)).toBeCloseTo(14.9985, 4);
  });
});
```

### Testing with Mocks
```typescript
import { vi, describe, it, expect, beforeEach } from 'vitest';

// Mock dependencies
const mockPrisma = {
  user: {
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
};

const mockEmailService = {
  send: vi.fn(),
};

describe('UserService', () => {
  let userService: UserService;

  beforeEach(() => {
    vi.clearAllMocks();
    userService = new UserService(mockPrisma, mockEmailService);
  });

  describe('createUser', () => {
    it('should create user and send welcome email', async () => {
      // Arrange
      const input = { email: 'test@example.com', name: 'Test User' };
      mockPrisma.user.create.mockResolvedValue({ id: '123', ...input });
      mockEmailService.send.mockResolvedValue({ success: true });

      // Act
      const result = await userService.createUser(input);

      // Assert
      expect(mockPrisma.user.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ email: input.email }),
      });
      expect(mockEmailService.send).toHaveBeenCalledWith({
        to: input.email,
        template: 'welcome',
      });
      expect(result.id).toBe('123');
    });

    it('should not send email if user creation fails', async () => {
      mockPrisma.user.create.mockRejectedValue(new Error('DB error'));

      await expect(userService.createUser({ email: 'test@example.com' }))
        .rejects.toThrow('DB error');
      
      expect(mockEmailService.send).not.toHaveBeenCalled();
    });
  });
});
```

---

## Integration Test Patterns

### API Route Testing
```typescript
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { testClient, setupTestDB, teardownTestDB, resetTestDB } from './helpers';

describe('POST /api/bookings', () => {
  beforeAll(async () => {
    await setupTestDB();
  });

  afterAll(async () => {
    await teardownTestDB();
  });

  beforeEach(async () => {
    await resetTestDB();
  });

  it('should create booking when authenticated', async () => {
    // Arrange
    const user = await createTestUser();
    const artist = await createTestArtist();
    const token = await getAuthToken(user);

    // Act
    const response = await testClient
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        artistId: artist.id,
        date: '2024-02-01',
        serviceType: 'BRIDAL',
      });

    // Assert
    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      id: expect.any(String),
      artistId: artist.id,
      status: 'PENDING',
    });
  });

  it('should return 401 without authentication', async () => {
    const response = await testClient
      .post('/api/bookings')
      .send({ artistId: '123', date: '2024-02-01' });

    expect(response.status).toBe(401);
    expect(response.body.error).toBe('Unauthorized');
  });

  it('should return 400 for invalid data', async () => {
    const user = await createTestUser();
    const token = await getAuthToken(user);

    const response = await testClient
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ artistId: '' }); // Missing required fields

    expect(response.status).toBe(400);
    expect(response.body.error).toContain('validation');
  });

  it('should return 404 for non-existent artist', async () => {
    const user = await createTestUser();
    const token = await getAuthToken(user);

    const response = await testClient
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        artistId: 'non-existent-id',
        date: '2024-02-01',
        serviceType: 'BRIDAL',
      });

    expect(response.status).toBe(404);
  });
});
```

### Database Testing
```typescript
import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';

const prisma = new PrismaClient();

// Test helper for database isolation
export async function withTransaction<T>(
  fn: (tx: PrismaClient) => Promise<T>
): Promise<T> {
  // Run test in transaction and rollback
  return prisma.$transaction(async (tx) => {
    const result = await fn(tx as PrismaClient);
    throw new RollbackError(result); // Force rollback
  }).catch((e) => {
    if (e instanceof RollbackError) return e.result;
    throw e;
  });
}

// Usage
it('should update user balance atomically', async () => {
  await withTransaction(async (tx) => {
    const user = await tx.user.create({ data: { email: 'test@test.com', balance: 100 } });
    
    await tx.user.update({
      where: { id: user.id },
      data: { balance: { increment: 50 } },
    });
    
    const updated = await tx.user.findUnique({ where: { id: user.id } });
    expect(updated.balance).toBe(150);
  });
  // Transaction rolled back - DB unchanged
});
```

---

## E2E Test Patterns (Playwright)

### Page Object Model
```typescript
// pages/login.page.ts
import { Page, Locator } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.getByLabel('Email');
    this.passwordInput = page.getByLabel('Password');
    this.submitButton = page.getByRole('button', { name: 'Sign In' });
    this.errorMessage = page.getByRole('alert');
  }

  async goto() {
    await this.page.goto('/login');
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async expectError(message: string) {
    await expect(this.errorMessage).toContainText(message);
  }
}

// tests/auth.spec.ts
import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/login.page';

test.describe('Authentication', () => {
  test('should login successfully with valid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('test@example.com', 'validPassword123');
    
    await expect(page).toHaveURL('/dashboard');
    await expect(page.getByText('Welcome back')).toBeVisible();
  });

  test('should show error for invalid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('test@example.com', 'wrongPassword');
    
    await loginPage.expectError('Invalid credentials');
    await expect(page).toHaveURL('/login');
  });
});
```

### Data Test ID Best Practices
```tsx
// Component
<button data-testid="submit-booking-btn">Book Now</button>

// Test - Prefer role-based queries
await page.getByRole('button', { name: 'Book Now' }).click(); // ✅ Best

// Only use testid when no semantic alternative
await page.getByTestId('submit-booking-btn').click(); // ✅ OK if needed
```

---

## Test Fixtures & Factories

### Factory Pattern
```typescript
// factories/user.factory.ts
import { faker } from '@faker-js/faker';

interface UserOverrides {
  email?: string;
  name?: string;
  role?: 'CUSTOMER' | 'ARTIST' | 'ADMIN';
}

export function createUserData(overrides: UserOverrides = {}) {
  return {
    email: overrides.email ?? faker.internet.email(),
    name: overrides.name ?? faker.person.fullName(),
    role: overrides.role ?? 'CUSTOMER',
    password: faker.internet.password({ length: 16 }),
    createdAt: new Date(),
  };
}

export async function createUser(prisma: PrismaClient, overrides: UserOverrides = {}) {
  const data = createUserData(overrides);
  return prisma.user.create({ data });
}

// Usage
const admin = await createUser(prisma, { role: 'ADMIN' });
const customer = await createUser(prisma); // Random customer
```

### Fixture Composition
```typescript
// fixtures/booking.fixture.ts
export async function createCompleteBooking(prisma: PrismaClient) {
  const customer = await createUser(prisma, { role: 'CUSTOMER' });
  const artistUser = await createUser(prisma, { role: 'ARTIST' });
  const artist = await createArtist(prisma, { userId: artistUser.id });
  
  const booking = await prisma.booking.create({
    data: {
      customerId: customer.id,
      artistId: artist.id,
      date: faker.date.future(),
      serviceType: 'BRIDAL',
      amount: 5000,
      status: 'CONFIRMED',
    },
  });

  return { customer, artist, artistUser, booking };
}
```

---

## Testing Anti-Patterns

### ❌ Testing Implementation Details
```typescript
// BAD - Tests internal state
expect(component.state.isLoading).toBe(true);
expect(service._cache).toContain(key);

// GOOD - Tests observable behavior
expect(screen.getByText('Loading...')).toBeVisible();
expect(await service.get(key)).toEqual(expectedValue);
```

### ❌ Flaky Tests
```typescript
// BAD - Race conditions
await page.click('button');
expect(page.url()).toBe('/success'); // May fail if slow

// GOOD - Wait for expected state
await page.click('button');
await expect(page).toHaveURL('/success');
```

### ❌ Over-mocking
```typescript
// BAD - Testing the mock, not the code
const mockFn = vi.fn().mockReturnValue(42);
expect(mockFn()).toBe(42); // Useless test

// GOOD - Mock dependencies, test behavior
const mockDB = { findUser: vi.fn().mockResolvedValue(testUser) };
const result = await userService.getProfile('123');
expect(result.name).toBe(testUser.name);
```

### ❌ Asserting Too Much
```typescript
// BAD - Brittle, fails for any change
expect(result).toEqual({
  id: '123',
  name: 'Test',
  email: 'test@test.com',
  createdAt: expect.any(Date),
  updatedAt: expect.any(Date),
  // ... 20 more fields
});

// GOOD - Assert what matters
expect(result).toMatchObject({
  id: '123',
  name: 'Test',
});
```

---

## Coverage Guidelines

| Type | Target | Notes |
|------|--------|-------|
| Line Coverage | ≥80% | Essential code covered |
| Branch Coverage | ≥80% | All if/else paths |
| Function Coverage | ≥90% | All exported functions |

### What NOT to Test
- Framework internals
- Generated code
- Third-party library behavior
- Simple getters/setters
- Configuration files

---

## Test Naming Convention

```
[Unit under test] should [expected behavior] when [scenario/condition]
```

Examples:
- `OrderService should apply 10% discount when customer is premium`
- `Login form should show error when email is invalid`
- `API should return 404 when resource not found`

---

## Quick Commands

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific file
npm test -- user.test.ts

# Run in watch mode
npm test -- --watch

# Run E2E tests
npm run test:e2e

# Run with UI
npx playwright test --ui
```
