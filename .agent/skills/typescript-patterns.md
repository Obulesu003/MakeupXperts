# 📘 TypeScript Patterns Skill

Comprehensive TypeScript patterns for type-safe, maintainable code.

---

## Type Fundamentals

### Basic Types

```typescript
// Primitives
const name: string = 'Alice';
const age: number = 30;
const isActive: boolean = true;
const nothing: null = null;
const missing: undefined = undefined;

// Arrays
const numbers: number[] = [1, 2, 3];
const names: Array<string> = ['Alice', 'Bob'];

// Tuple
const pair: [string, number] = ['age', 30];

// Object
const user: { name: string; age: number } = { name: 'Alice', age: 30 };

// Any (avoid!)
const anything: any = 'could be anything';

// Unknown (safe any)
const data: unknown = fetchData();
if (typeof data === 'string') {
  console.log(data.toUpperCase()); // Now safe to use
}

// Never (unreachable)
function throwError(msg: string): never {
  throw new Error(msg);
}
```

### Interface vs Type

```typescript
// Interface - For object shapes, extensible
interface User {
  id: string;
  name: string;
}

interface Admin extends User {
  permissions: string[];
}

// Declaration merging (interfaces only)
interface User {
  email: string; // Adds to existing User
}

// Type - For unions, intersections, utilities
type Status = 'pending' | 'active' | 'inactive';
type UserWithStatus = User & { status: Status };
type ID = string | number;

// Use interface for: Objects, classes, extensibility
// Use type for: Unions, intersections, mapped types
```

---

## Advanced Types

### Union & Intersection

```typescript
// Union - Either/Or
type Result = Success | Error;
type ID = string | number;

function processId(id: ID) {
  if (typeof id === 'string') {
    return id.toUpperCase();
  }
  return id * 2;
}

// Intersection - Combined
type Person = { name: string };
type Employee = { employeeId: string };
type Staff = Person & Employee; // Has both

const staff: Staff = { name: 'Alice', employeeId: 'E123' };
```

### Literal Types

```typescript
// String literals
type Direction = 'north' | 'south' | 'east' | 'west';
type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

// Numeric literals
type DiceRoll = 1 | 2 | 3 | 4 | 5 | 6;

// Const assertion
const config = {
  endpoint: '/api',
  method: 'GET',
} as const;
// Type: { readonly endpoint: "/api"; readonly method: "GET"; }
```

### Discriminated Unions

```typescript
// Pattern: Common field to discriminate
type ApiResponse =
  | { status: 'success'; data: User[] }
  | { status: 'error'; error: string }
  | { status: 'loading' };

function handleResponse(response: ApiResponse) {
  switch (response.status) {
    case 'success':
      return response.data; // TypeScript knows data exists
    case 'error':
      return response.error; // TypeScript knows error exists
    case 'loading':
      return 'Loading...';
  }
}
```

---

## Generics

### Basic Generics

```typescript
// Generic function
function identity<T>(value: T): T {
  return value;
}

const str = identity('hello'); // string
const num = identity(42); // number

// Generic interface
interface Box<T> {
  value: T;
}

const stringBox: Box<string> = { value: 'hello' };
const numberBox: Box<number> = { value: 42 };

// Generic class
class Container<T> {
  constructor(private value: T) {}
  getValue(): T {
    return this.value;
  }
}
```

### Generic Constraints

```typescript
// Extend to constrain
interface Lengthwise {
  length: number;
}

function logLength<T extends Lengthwise>(arg: T): T {
  console.log(arg.length); // OK, T has length
  return arg;
}

logLength('hello'); // OK
logLength([1, 2, 3]); // OK
logLength(123); // Error: number doesn't have length

// Constrain to object keys
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user = { name: 'Alice', age: 30 };
getProperty(user, 'name'); // OK, returns string
getProperty(user, 'email'); // Error: 'email' not in user
```

### Multiple Generics

```typescript
// Multiple type parameters
function pair<T, U>(first: T, second: U): [T, U] {
  return [first, second];
}

const result = pair('hello', 42); // [string, number]

// Generic with defaults
interface Response<T = unknown> {
  data: T;
  status: number;
}

const response: Response = { data: {}, status: 200 }; // T = unknown
const userResponse: Response<User> = { data: user, status: 200 };
```

---

## Utility Types

### Built-in Utilities

```typescript
interface User {
  id: string;
  name: string;
  email: string;
  age: number;
}

// Partial - All optional
type PartialUser = Partial<User>;
// { id?: string; name?: string; ... }

// Required - All required
type RequiredUser = Required<PartialUser>;

// Readonly - All readonly
type ReadonlyUser = Readonly<User>;

// Pick - Select properties
type UserPreview = Pick<User, 'id' | 'name'>;
// { id: string; name: string; }

// Omit - Remove properties
type UserWithoutEmail = Omit<User, 'email'>;
// { id: string; name: string; age: number; }

// Record - Key-value map
type UserMap = Record<string, User>;

// Extract/Exclude - Filter unions
type AllTypes = string | number | boolean;
type StringOrNumber = Extract<AllTypes, string | number>;
type JustBoolean = Exclude<AllTypes, string | number>;

// NonNullable
type MaybeString = string | null | undefined;
type DefiniteString = NonNullable<MaybeString>; // string

// ReturnType / Parameters
type FnReturn = ReturnType<typeof myFunction>;
type FnParams = Parameters<typeof myFunction>;
```

### Custom Utility Types

```typescript
// Deep Partial
type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

// Nullable
type Nullable<T> = T | null;

// Optional fields
type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
type UserOptionalEmail = Optional<User, 'email'>;
```

---

## Type Guards

### Type Predicates

```typescript
// User-defined type guard
function isUser(value: unknown): value is User {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'name' in value
  );
}

// Usage
const data: unknown = fetchData();
if (isUser(data)) {
  console.log(data.name); // TypeScript knows it's User
}

// Generic type guard
function isDefined<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}

const items = [1, null, 2, undefined, 3];
const defined = items.filter(isDefined); // number[]
```

### Narrowing

```typescript
// typeof narrowing
function process(value: string | number) {
  if (typeof value === 'string') {
    return value.toUpperCase(); // string methods available
  }
  return value * 2; // number methods available
}

// instanceof narrowing
function logError(error: Error | string) {
  if (error instanceof Error) {
    console.log(error.message);
  } else {
    console.log(error);
  }
}

// in narrowing
interface Bird { fly(): void; }
interface Fish { swim(): void; }

function move(animal: Bird | Fish) {
  if ('fly' in animal) {
    animal.fly();
  } else {
    animal.swim();
  }
}
```

---

## Error Handling Types

### Result Pattern

```typescript
type Result<T, E = Error> =
  | { success: true; data: T }
  | { success: false; error: E };

async function fetchUser(id: string): Promise<Result<User>> {
  try {
    const user = await api.getUser(id);
    return { success: true, data: user };
  } catch (error) {
    return { success: false, error: error as Error };
  }
}

// Usage
const result = await fetchUser('123');
if (result.success) {
  console.log(result.data.name); // User
} else {
  console.error(result.error.message); // Error
}
```

---

## Module Patterns

### Barrel Exports

```typescript
// components/index.ts
export { Button } from './Button';
export { Input } from './Input';
export { Modal } from './Modal';

// Usage
import { Button, Input, Modal } from './components';
```

### Type-only Imports

```typescript
// Import only types (not values)
import type { User, Order } from './types';

// Import both types and values
import { UserRole } from './types';
import type { User } from './types';
```

---

## Quick Reference

### tsconfig Strict Options

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "noImplicitReturns": true,
    "noUncheckedIndexedAccess": true
  }
}
```

### Common Patterns

```typescript
// Assertion functions
function assert(condition: unknown, msg?: string): asserts condition {
  if (!condition) throw new Error(msg);
}

// Exhaustive check
function exhaustive(x: never): never {
  throw new Error(`Unexpected: ${x}`);
}

// Template literal types
type Route = `/api/${string}`;
type EventName = `on${Capitalize<string>}`;
```
