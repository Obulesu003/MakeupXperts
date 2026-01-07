---
description: Quality assurance mode. Test strategy design and automated execution.
---

# 🧪 EXHAUSTIVE QA WORKFLOW

**Expected Duration:** 4-12 hours per feature
**Output:** Comprehensive test coverage, documented quality

---

## 🎯 ABSOLUTE RULES FOR QA

1. **NEVER skip test planning** - define what to test first
2. **ALWAYS automate critical paths** - manual is not reliable
3. **NEVER ship without regression** - protect existing features
4. **ALWAYS test on real devices** - emulators lie
5. **ALWAYS test edge cases** - users are creative
6. **NEVER ignore flaky tests** - fix or remove
7. **ALWAYS document bugs clearly** - reproducible steps
8. **ALWAYS verify fixes** - confirm resolution

---

## 👥 EXPERT COUNCIL (12 ROLES)

1. **QA Lead** - Strategy, planning
2. **Test Automation Engineer** - Framework, scripts
3. **Manual Tester** - Exploratory, edge cases
4. **Performance Tester** - Load, stress
5. **Security Tester** - Vulnerability
6. **Mobile Tester** - iOS, Android
7. **API Tester** - Backend validation
8. **Accessibility Tester** - WCAG compliance
9. **UX Tester** - Usability
10. **DevOps Engineer** - CI/CD integration
11. **Developer** - Testability
12. **Product Manager** - Acceptance criteria

---

## 📋 PHASE 0: TEST PLANNING

### 0.1 Requirements Analysis
- [ ] User stories reviewed
- [ ] Acceptance criteria clear
- [ ] Edge cases identified
- [ ] Dependencies mapped
- [ ] Risk areas identified

### 0.2 Test Strategy

| Type | Coverage | Automation |
|------|----------|------------|
| Unit | Business logic | 100% |
| Integration | APIs, services | 80%+ |
| E2E | Critical paths | Key flows |
| Manual | Exploratory | Edge cases |

---

## 🧪 PHASE 1: UNIT TESTING

### 1.1 Coverage
- [ ] Business logic covered
- [ ] Edge cases tested
- [ ] Error paths tested
- [ ] Happy paths tested
- [ ] Mocks for dependencies

### 1.2 Quality
- [ ] Tests are independent
- [ ] Tests are deterministic
- [ ] Tests are fast
- [ ] Tests are readable

---

## 🔗 PHASE 2: INTEGRATION TESTING

### 2.1 API Testing
- [ ] All endpoints tested
- [ ] Status codes verified
- [ ] Response schemas validated
- [ ] Error responses tested
- [ ] Auth tested
- [ ] Rate limits tested

### 2.2 Database Testing
- [ ] CRUD operations
- [ ] Constraints tested
- [ ] Transactions tested
- [ ] Migration tested

---

## 🖥️ PHASE 3: E2E TESTING

### 3.1 Critical Paths
- [ ] Registration/Login
- [ ] Core feature flow
- [ ] Checkout/Payment
- [ ] Error handling
- [ ] Logout/Session

### 3.2 Cross-browser
- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Edge
- [ ] Mobile browsers

### 3.3 Responsive
- [ ] Desktop
- [ ] Tablet
- [ ] Mobile

---

## ⚡ PHASE 4: PERFORMANCE TESTING

### 4.1 Load Testing
- [ ] Baseline established
- [ ] Expected load tested
- [ ] Peak load tested
- [ ] Stress test (2-3x)
- [ ] Spike test

### 4.2 Metrics
- [ ] Response times (p50, p95, p99)
- [ ] Throughput
- [ ] Error rate
- [ ] Resource usage

---

## 🔐 PHASE 5: SECURITY TESTING

### 5.1 OWASP Top 10
- [ ] Injection
- [ ] Broken auth
- [ ] Sensitive data exposure
- [ ] XSS
- [ ] CSRF
- [ ] Security misconfig

### 5.2 Tools
- [ ] OWASP ZAP scan
- [ ] Dependency scan
- [ ] Header analysis

---

## ♿ PHASE 6: ACCESSIBILITY TESTING

- [ ] axe automated scan
- [ ] Keyboard navigation
- [ ] Screen reader test
- [ ] Color contrast
- [ ] Focus management

---

## 🐛 PHASE 7: BUG MANAGEMENT

### 7.1 Bug Report
- [ ] Title: Clear summary
- [ ] Steps: Reproducible
- [ ] Expected: What should happen
- [ ] Actual: What happened
- [ ] Evidence: Screenshots/logs
- [ ] Severity: P0-P3
- [ ] Environment: Where tested

### 7.2 Severity

| Level | Description | SLA |
|-------|-------------|-----|
| P0 | Blocker | Fix now |
| P1 | Critical | Same day |
| P2 | Major | Same sprint |
| P3 | Minor | Backlog |

---

## 📊 PHASE 8: REGRESSION TESTING

- [ ] Smoke tests pass
- [ ] Critical paths pass
- [ ] No new bugs in existing
- [ ] Performance not degraded
- [ ] Security baseline maintained
