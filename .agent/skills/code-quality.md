# 📐 Code Quality Skill

Comprehensive code quality patterns for maintainable, readable code.

---

## SOLID Principles

### S - Single Responsibility

```typescript
// ❌ BAD - Multiple responsibilities
class UserService {
  async createUser(data: UserInput) { /* ... */ }
  async sendEmail(email: string, template: string) { /* ... */ }
  async generateReport(userId: string) { /* ... */ }
  async processPayment(userId: string, amount: number) { /* ... */ }
}

// ✅ GOOD - Single responsibility each
class UserService {
  async createUser(data: UserInput) { /* ... */ }
  async updateUser(id: string, data: Partial<User>) { /* ... */ }
}

class EmailService {
  async send(email: string, template: string) { /* ... */ }
}

class ReportService {
  async generate(userId: string) { /* ... */ }
}
```

### O - Open/Closed

```typescript
// ❌ BAD - Must modify to add discount types
function calculateDiscount(type: string, amount: number) {
  switch (type) {
    case 'percentage': return amount * 0.1;
    case 'fixed': return 10;
    // Must add new case for each type
  }
}

// ✅ GOOD - Open for extension, closed for modification
interface DiscountStrategy {
  calculate(amount: number): number;
}

class PercentageDiscount implements DiscountStrategy {
  constructor(private percentage: number) {}
  calculate(amount: number) { return amount * (this.percentage / 100); }
}

class FixedDiscount implements DiscountStrategy {
  constructor(private discount: number) {}
  calculate(amount: number) { return this.discount; }
}

// Add new types without modifying existing code
class FirstTimeDiscount implements DiscountStrategy {
  calculate(amount: number) { return amount * 0.2; }
}
```

### L - Liskov Substitution

```typescript
// ❌ BAD - Subclass changes behavior unexpectedly
class Bird {
  fly() { return 'flying'; }
}

class Penguin extends Bird {
  fly() { throw new Error("Can't fly"); } // Violates LSP
}

// ✅ GOOD - Proper abstraction
interface Bird {
  move(): string;
}

class Eagle implements Bird {
  move() { return 'flying'; }
}

class Penguin implements Bird {
  move() { return 'swimming'; }
}
```

### I - Interface Segregation

```typescript
// ❌ BAD - Fat interface
interface Worker {
  work(): void;
  eat(): void;
  sleep(): void;
  attendMeeting(): void;
}

// Robot can't eat or sleep!
class Robot implements Worker {
  work() { /* ... */ }
  eat() { throw new Error("Robots don't eat"); }
  sleep() { throw new Error("Robots don't sleep"); }
  attendMeeting() { /* ... */ }
}

// ✅ GOOD - Segregated interfaces
interface Workable {
  work(): void;
}

interface Feedable {
  eat(): void;
}

interface Sleepable {
  sleep(): void;
}

class Human implements Workable, Feedable, Sleepable {
  work() { /* ... */ }
  eat() { /* ... */ }
  sleep() { /* ... */ }
}

class Robot implements Workable {
  work() { /* ... */ }
}
```

### D - Dependency Inversion

```typescript
// ❌ BAD - High-level depends on low-level
class OrderService {
  private db = new PostgresDatabase(); // Tight coupling
  
  async createOrder(data: OrderInput) {
    return this.db.insert('orders', data);
  }
}

// ✅ GOOD - Both depend on abstraction
interface Database {
  insert(table: string, data: unknown): Promise<unknown>;
  find(table: string, query: unknown): Promise<unknown>;
}

class OrderService {
  constructor(private db: Database) {} // Injected dependency
  
  async createOrder(data: OrderInput) {
    return this.db.insert('orders', data);
  }
}

// Can use any database implementation
const orderService = new OrderService(new PostgresDatabase());
const testOrderService = new OrderService(new InMemoryDatabase());
```

---

## Clean Code Practices

### Naming Conventions

```typescript
// ❌ BAD
const d = new Date();
const yyyymmdd = format(d);
const temp = users.filter(u => u.a > 18);
function process(x) { /* ... */ }

// ✅ GOOD
const currentDate = new Date();
const formattedDate = format(currentDate);
const adultUsers = users.filter(user => user.age >= 18);
function processPayment(order: Order): PaymentResult { /* ... */ }
```

### Naming Rules

| Type | Convention | Example |
|------|------------|---------|
| Variables | camelCase, descriptive | `userEmail`, `isActive` |
| Constants | UPPER_SNAKE_CASE | `MAX_RETRIES`, `API_URL` |
| Functions | camelCase, verb prefix | `fetchUser`, `calculateTotal` |
| Classes | PascalCase, noun | `UserService`, `PaymentProcessor` |
| Interfaces | PascalCase | `UserInput`, `PaymentResult` |
| Booleans | is/has/can prefix | `isValid`, `hasPermission` |

### Function Design

```typescript
// ❌ BAD - Too many params, does too much
function processOrder(
  userId, productId, quantity, discountCode, 
  shippingAddress, billingAddress, paymentMethod,
  saveCard, giftWrap, message
) {
  // 200 lines of code
}

// ✅ GOOD - Parameters object + single responsibility
interface ProcessOrderInput {
  userId: string;
  items: OrderItem[];
  discount?: DiscountCode;
  shipping: Address;
  payment: PaymentDetails;
}

async function processOrder(input: ProcessOrderInput): Promise<OrderResult> {
  const validated = validateOrder(input);
  const order = await createOrder(validated);
  const payment = await processPayment(order);
  return { order, payment };
}
```

### Early Returns

```typescript
// ❌ BAD - Deep nesting
function processUser(user: User | null) {
  if (user) {
    if (user.isActive) {
      if (user.hasPermission) {
        // actual logic here
        return result;
      } else {
        return { error: 'No permission' };
      }
    } else {
      return { error: 'User inactive' };
    }
  } else {
    return { error: 'User not found' };
  }
}

// ✅ GOOD - Guard clauses with early returns
function processUser(user: User | null) {
  if (!user) return { error: 'User not found' };
  if (!user.isActive) return { error: 'User inactive' };
  if (!user.hasPermission) return { error: 'No permission' };
  
  // actual logic here - flat and readable
  return result;
}
```

---

## Code Smells & Refactoring

### Magic Numbers

```typescript
// ❌ BAD
if (user.age >= 21) { /* ... */ }
setTimeout(fn, 86400000);
const tax = price * 0.18;

// ✅ GOOD
const LEGAL_DRINKING_AGE = 21;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const GST_RATE = 0.18;

if (user.age >= LEGAL_DRINKING_AGE) { /* ... */ }
setTimeout(fn, ONE_DAY_MS);
const tax = price * GST_RATE;
```

### Duplicate Code

```typescript
// ❌ BAD - Same validation repeated
function createUser(email: string) {
  if (!email || !email.includes('@')) {
    throw new Error('Invalid email');
  }
  // ...
}

function updateUser(email: string) {
  if (!email || !email.includes('@')) {
    throw new Error('Invalid email');
  }
  // ...
}

// ✅ GOOD - Extract common logic
function validateEmail(email: string): void {
  if (!email || !email.includes('@')) {
    throw new Error('Invalid email');
  }
}

function createUser(email: string) {
  validateEmail(email);
  // ...
}

function updateUser(email: string) {
  validateEmail(email);
  // ...
}
```

### Long Functions

```typescript
// ❌ BAD - 100+ line function doing everything
async function processOrder(data) {
  // 20 lines of validation
  // 30 lines of inventory check
  // 25 lines of payment processing
  // 25 lines of notification
}

// ✅ GOOD - Decomposed into focused functions
async function processOrder(data: OrderInput): Promise<OrderResult> {
  const validated = validateOrderInput(data);
  const inventory = await checkInventory(validated.items);
  const order = await createOrder(validated, inventory);
  const payment = await processPayment(order);
  await sendNotifications(order, payment);
  return { order, payment };
}
```

---

## TypeScript Best Practices

### Strict Types

```typescript
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noImplicitReturns": true
  }
}
```

### Type vs Interface

```typescript
// Interface - For object shapes, can be extended
interface User {
  id: string;
  name: string;
}

interface Admin extends User {
  permissions: string[];
}

// Type - For unions, intersections, primitives
type Role = 'CUSTOMER' | 'ARTIST' | 'ADMIN';
type UserWithRole = User & { role: Role };
type ID = string | number;
```

### Avoid `any`

```typescript
// ❌ BAD
function processData(data: any) {
  return data.something;
}

// ✅ GOOD - Be specific
function processData(data: UserData) {
  return data.something;
}

// ✅ OK - When truly unknown
function processData(data: unknown) {
  if (isUserData(data)) {
    return data.something;
  }
  throw new Error('Invalid data');
}

// Type guard
function isUserData(data: unknown): data is UserData {
  return typeof data === 'object' && data !== null && 'something' in data;
}
```

---

## Error Handling

### Specific Error Types

```typescript
// Define specific errors
class ValidationError extends Error {
  constructor(
    message: string,
    public readonly field: string,
    public readonly code: string
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

class NotFoundError extends Error {
  constructor(public readonly resource: string, public readonly id: string) {
    super(`${resource} not found: ${id}`);
    this.name = 'NotFoundError';
  }
}

// Use specific errors
function findUser(id: string) {
  const user = db.findById(id);
  if (!user) throw new NotFoundError('User', id);
  return user;
}

// Handle specifically
try {
  await processOrder(data);
} catch (error) {
  if (error instanceof ValidationError) {
    return res.status(400).json({ error: error.message, field: error.field });
  }
  if (error instanceof NotFoundError) {
    return res.status(404).json({ error: error.message });
  }
  throw error; // Re-throw unknown errors
}
```

---

## Code Review Checklist

### Correctness
- [ ] Does the code do what it's supposed to?
- [ ] Are edge cases handled?
- [ ] Are error cases handled?

### Readability
- [ ] Are names descriptive and consistent?
- [ ] Is the code self-documenting?
- [ ] Are complex parts commented?

### Maintainability
- [ ] Is there duplication?
- [ ] Are functions focused (SRP)?
- [ ] Is the code testable?

### Performance
- [ ] Are there unnecessary operations?
- [ ] Are there N+1 queries?
- [ ] Is appropriate caching used?

### Security
- [ ] Is input validated?
- [ ] Are auth checks present?
- [ ] Are secrets protected?

---

## Quick Reference

### Refactoring Patterns

| Smell | Refactoring |
|-------|-------------|
| Long function | Extract Method |
| Duplicate code | Extract Function |
| Long parameter list | Parameter Object |
| Magic number | Extract Constant |
| Deep nesting | Guard Clauses |
| God class | Extract Class |
| Feature envy | Move Method |
| Data clumps | Extract Class |
