---
description: Quality assurance mode. Test strategy design and automated execution.
---

# 🧪 QA WORKFLOW

This workflow performs **comprehensive quality assurance** including test strategy design, test case creation, automated test execution, and quality gate validation.

**Expected Duration:** 2-6 hours depending on scope
**Output:** Test plan, test cases, automation scripts, quality report

---

## 🎯 ABSOLUTE RULES FOR QA

1. **Test early, test often** - Shift left, find bugs early
2. **Automate the repetitive** - Manual testing doesn't scale
3. **Risk-based testing** - Focus on critical paths
4. **Requirements traceability** - Every requirement tested
5. **Independence** - QA validates, doesn't just confirm
6. **Reproducible** - Every bug reproducible with steps
7. **Metrics-driven** - Measure quality, don't guess
8. **Continuous** - Quality is ongoing, not a phase

---

## 👥 QA COUNCIL (10 ROLES)

### Test Design
1. **QA Architect** - Test strategy, automation framework
2. **Test Analyst** - Test case design, coverage
3. **Domain Expert** - Business logic validation

### Test Execution
4. **Manual Tester** - Exploratory, usability
5. **Automation Engineer** - Script development
6. **Performance Tester** - Load, stress testing

### Quality Assurance
7. **Security Tester** - Vulnerability testing
8. **Accessibility Tester** - A11y compliance
9. **Integration Tester** - System interactions

### Oversight
10. **Test Manager** - Quality gates, sign-off

---

## 📋 PHASE 1: TEST STRATEGY

### 1.1 Test Scope
```markdown
## Test Scope

### In Scope
| Area | Type | Priority |
|------|------|----------|
| User registration | Functional | Critical |
| Payment flow | Functional | Critical |
| Dashboard | UI | High |

### Out of Scope
- [Areas not being tested]
- [Reason for exclusion]

### Test Levels
- [ ] Unit Testing (Dev responsibility)
- [ ] Integration Testing
- [ ] System Testing
- [ ] E2E Testing
- [ ] UAT
```

### 1.2 Test Approach
```markdown
## Test Approach

### Testing Types
| Type | Tool | Coverage Target |
|------|------|-----------------|
| Unit | Vitest/Jest | 80% |
| Integration | Vitest | 70% |
| E2E | Playwright | Critical paths |
| Performance | k6 | Key endpoints |
| Security | OWASP ZAP | All inputs |

### Environment
| Environment | Purpose | Data |
|-------------|---------|------|
| Dev | Developer testing | Mocked |
| Staging | QA testing | Sanitized prod |
| Pre-prod | Final validation | Prod mirror |
```

---

## 📋 PHASE 2: TEST CASE DESIGN

### 2.1 Test Case Template
```markdown
## Test Case: TC-[ID]

**Title**: [Descriptive title]
**Priority**: [Critical/High/Medium/Low]
**Type**: [Functional/UI/Integration/Performance]

### Preconditions
- [Precondition 1]
- [Precondition 2]

### Test Steps
| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | [Action] | [Expected] |
| 2 | [Action] | [Expected] |
| 3 | [Action] | [Expected] |

### Test Data
| Field | Value |
|-------|-------|
| Email | test@example.com |
| Password | Test@123 |

### Postconditions
- [State after test]
```

### 2.2 Test Case Categories
```markdown
## Test Categories

### Positive Tests (Happy Path)
- [ ] TC-001: Successful user registration
- [ ] TC-002: Successful login
- [ ] TC-003: Complete purchase flow

### Negative Tests
- [ ] TC-010: Invalid email format
- [ ] TC-011: Wrong password
- [ ] TC-012: Insufficient funds

### Boundary Tests
- [ ] TC-020: Minimum password length
- [ ] TC-021: Maximum input length
- [ ] TC-022: Zero quantity

### Edge Cases
- [ ] TC-030: Concurrent requests
- [ ] TC-031: Session timeout
- [ ] TC-032: Network failure

### Security Tests
- [ ] TC-040: SQL injection
- [ ] TC-041: XSS attempt
- [ ] TC-042: CSRF protection
```

---

## 📋 PHASE 3: TEST AUTOMATION

### 3.1 Unit Test Pattern
```typescript
// tests/unit/service.test.ts
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { OrderService } from '@/lib/services/order';

describe('OrderService', () => {
  let service: OrderService;
  let mockDb: any;

  beforeEach(() => {
    mockDb = {
      order: { create: vi.fn(), findUnique: vi.fn() }
    };
    service = new OrderService(mockDb);
  });

  describe('createOrder', () => {
    it('should create order with valid input', async () => {
      const input = { userId: '123', items: [{ id: '1', qty: 2 }] };
      mockDb.order.create.mockResolvedValue({ id: 'order-1', ...input });

      const result = await service.createOrder(input);

      expect(result.id).toBe('order-1');
      expect(mockDb.order.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ userId: '123' })
      });
    });

    it('should throw on empty items', async () => {
      const input = { userId: '123', items: [] };

      await expect(service.createOrder(input))
        .rejects.toThrow('Order must have items');
    });
  });
});
```

### 3.2 Integration Test Pattern
```typescript
// tests/integration/api.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createTestClient, resetDatabase } from '../helpers';

describe('POST /api/orders', () => {
  let client: TestClient;

  beforeAll(async () => {
    await resetDatabase();
    client = await createTestClient();
  });

  afterAll(async () => {
    await client.cleanup();
  });

  it('should create order when authenticated', async () => {
    const response = await client
      .withAuth('user@test.com')
      .post('/api/orders')
      .send({ items: [{ productId: 'prod-1', quantity: 2 }] });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('id');
    expect(response.body.status).toBe('pending');
  });

  it('should reject unauthenticated requests', async () => {
    const response = await client
      .post('/api/orders')
      .send({ items: [{ productId: 'prod-1', quantity: 2 }] });

    expect(response.status).toBe(401);
  });
});
```

### 3.3 E2E Test Pattern
```typescript
// tests/e2e/checkout.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Checkout Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('complete purchase flow', async ({ page }) => {
    // Login
    await page.click('[data-testid="login-btn"]');
    await page.fill('[name="email"]', 'test@example.com');
    await page.fill('[name="password"]', 'Test@123');
    await page.click('[type="submit"]');
    await expect(page.locator('[data-testid="user-menu"]')).toBeVisible();

    // Add to cart
    await page.goto('/products/1');
    await page.click('[data-testid="add-to-cart"]');
    await expect(page.locator('[data-testid="cart-count"]')).toHaveText('1');

    // Checkout
    await page.click('[data-testid="checkout-btn"]');
    await page.fill('[name="card"]', '4111111111111111');
    await page.click('[data-testid="pay-btn"]');

    // Confirmation
    await expect(page.locator('[data-testid="order-success"]')).toBeVisible();
  });

  test('shows error for invalid card', async ({ page }) => {
    // ... login and add to cart ...
    await page.fill('[name="card"]', '1234');
    await page.click('[data-testid="pay-btn"]');
    await expect(page.locator('[data-testid="error"]')).toContainText('Invalid card');
  });
});
```

---

## 📋 PHASE 4: SECURITY TESTING

### 4.1 Security Test Checklist
```markdown
## Security Tests

### Authentication
- [ ] Brute force protection
- [ ] Session fixation
- [ ] Password strength
- [ ] Token expiry

### Authorization
- [ ] IDOR (access other users' data)
- [ ] Privilege escalation
- [ ] Missing function checks

### Input Validation
- [ ] SQL injection
- [ ] XSS (stored, reflected)
- [ ] Command injection
- [ ] Path traversal

### Data Protection
- [ ] Sensitive data in responses
- [ ] Sensitive data in logs
- [ ] Encryption in transit
- [ ] Encryption at rest
```

### 4.2 Security Test Scripts
```typescript
// tests/security/injection.spec.ts
test.describe('Injection Tests', () => {
  const payloads = [
    "'; DROP TABLE users; --",
    "<script>alert('xss')</script>",
    "../../../etc/passwd",
    "{{7*7}}",
  ];

  for (const payload of payloads) {
    test(`should sanitize: ${payload.slice(0, 20)}...`, async ({ page }) => {
      await page.fill('[name="search"]', payload);
      await page.click('[type="submit"]');
      
      // Should not execute or return sensitive data
      await expect(page.locator('body')).not.toContainText('alert');
      await expect(page.locator('body')).not.toContainText('root:');
      await expect(page.locator('body')).not.toContainText('49');
    });
  }
});
```

---

## 📋 PHASE 5: PERFORMANCE TESTING

### 5.1 Performance Test Plan
```markdown
## Performance Tests

### Load Profile
| Scenario | Users | Duration | Target |
|----------|-------|----------|--------|
| Normal load | 100 | 10 min | p99 < 500ms |
| Peak load | 500 | 5 min | p99 < 1s |
| Stress test | 1000 | 2 min | No crashes |

### Key Transactions
| Transaction | Target Response | Target Throughput |
|-------------|-----------------|-------------------|
| Login | < 200ms | 100/s |
| Search | < 500ms | 200/s |
| Checkout | < 1s | 50/s |
```

### 5.2 k6 Script
```javascript
// tests/performance/load.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '2m', target: 100 },  // Ramp up
    { duration: '5m', target: 100 },  // Stay at 100
    { duration: '2m', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(99)<500'],
    http_req_failed: ['rate<0.01'],
  },
};

export default function () {
  const res = http.get('http://localhost:3000/api/products');
  
  check(res, {
    'status is 200': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500,
  });
  
  sleep(1);
}
```

---

## 📋 PHASE 6: TEST EXECUTION

### 6.1 Test Execution Checklist
```markdown
## Test Execution

### Pre-Execution
- [ ] Test environment ready
- [ ] Test data loaded
- [ ] Dependencies available
- [ ] Build deployed

### Execution
- [ ] Unit tests: `npm run test:unit`
- [ ] Integration tests: `npm run test:integration`
- [ ] E2E tests: `npm run test:e2e`
- [ ] Security tests: `npm run test:security`
- [ ] Performance tests: `npm run test:perf`

### Post-Execution
- [ ] Results collected
- [ ] Failures analyzed
- [ ] Bugs logged
- [ ] Report generated
```

### 6.2 Bug Report Template
```markdown
## Bug: [BUG-ID]

**Title**: [Short descriptive title]
**Severity**: [Critical/High/Medium/Low]
**Priority**: [P1/P2/P3/P4]

### Environment
- Browser: [Chrome 120]
- OS: [Windows 11]
- Build: [v1.2.3]

### Steps to Reproduce
1. [Step 1]
2. [Step 2]
3. [Step 3]

### Expected Result
[What should happen]

### Actual Result
[What actually happened]

### Evidence
- Screenshot: [link]
- Video: [link]
- Logs: [attached]

### Additional Info
[Any other relevant information]
```

---

## 📋 PHASE 7: QUALITY REPORTING

### 7.1 Quality Metrics
```markdown
## Quality Dashboard

### Test Metrics
| Metric | Target | Actual | Status |
|--------|--------|--------|--------|
| Test coverage | 80% | 75% | ⚠️ |
| Tests passing | 100% | 98% | ⚠️ |
| P1 bugs open | 0 | 0 | ✅ |
| P2 bugs open | < 5 | 3 | ✅ |

### Quality Gates
| Gate | Criteria | Status |
|------|----------|--------|
| Unit tests | > 80% coverage | ✅ Pass |
| Integration | All passing | ✅ Pass |
| E2E | All critical paths | ✅ Pass |
| Security | No high/critical | ✅ Pass |
| Performance | p99 < 500ms | ⚠️ Warn |
```

### 7.2 Test Summary Report
```markdown
## Test Summary Report

### Execution Summary
| Type | Total | Passed | Failed | Skipped |
|------|-------|--------|--------|---------|
| Unit | 150 | 148 | 2 | 0 |
| Integration | 50 | 50 | 0 | 0 |
| E2E | 30 | 28 | 2 | 0 |

### Defects Found
| Severity | New | Fixed | Open |
|----------|-----|-------|------|
| Critical | 0 | 0 | 0 |
| High | 2 | 1 | 1 |
| Medium | 5 | 3 | 2 |
| Low | 8 | 4 | 4 |

### Recommendation
[Ready for release / Needs fixes / Not ready]
```

---

## ✅ QA CHECKLIST

```markdown
## QA Checklist

### Strategy
- [ ] Test scope defined
- [ ] Test approach selected
- [ ] Tools configured
- [ ] Environment ready

### Design
- [ ] Test cases created
- [ ] Coverage mapped
- [ ] Data prepared

### Automation
- [ ] Unit tests written
- [ ] Integration tests written
- [ ] E2E tests written
- [ ] CI integrated

### Execution
- [ ] All tests run
- [ ] Bugs logged
- [ ] Results analyzed

### Reporting
- [ ] Metrics collected
- [ ] Quality gates evaluated
- [ ] Sign-off obtained
```

---

## 📚 OUTPUT ARTIFACTS

1. **test_plan.md** - Test strategy and scope
2. **test_cases/** - Test case documents
3. **tests/** - Automated test scripts
4. **bug_reports/** - Defect documentation
5. **quality_report.md** - Quality metrics and summary
