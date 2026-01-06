---
description: Intensive, multi-pass exhaustive security and code quality audit for a full-stack application
---

# 🔬 EXHAUSTIVE PLATFORM AUDIT WORKFLOW

This workflow performs a **MAXIMUM-DEPTH** audit of a full-stack application, examining **every single file** for security vulnerabilities, code quality issues, performance problems, and architectural flaws.

**Expected Duration:** 4-8 hours for a medium-sized application
**Output:** Evidence-locked report with 100+ categorized findings

---

## 🎯 ABSOLUTE RULES FOR THIS AUDIT

1. **NEVER skip a file** - every file type can contain issues
2. **Evidence-lock everything** - exact file:line for every finding
3. **Treat uncertainty as risk** - if unsure, flag it
4. **Follow data flow** - client → server → database → response
5. **Check commented code** - often hides bypasses
6. **Verify claims** - "TODO" means "NOT DONE"
7. **Assume adversarial input** - every user input is untrusted
8. **Check error paths** - success on failure is a critical bug

---

## 👥 EXPERT COUNCIL (16 ROLES)

Simulate review from ALL of these perspectives:

### Security & Compliance
1. **AppSec Engineer** - Auth bypass, injection, IDOR, XSS, CSRF
2. **Cloud Security Architect** - IAM, secrets, network exposure
3. **Penetration Tester** - Attack surface, exploit chains
4. **Compliance Officer** - PII, GDPR, consent, audit trails
5. **Fraud/Abuse Analyst** - Rate limiting, abuse vectors, referral fraud

### Backend & Data
6. **Principal Backend Engineer** - API design, state machines, validation
7. **Database Architect** - Schema design, constraints, indexes, queries
8. **Distributed Systems Engineer** - Race conditions, consistency, idempotency
9. **Payments Engineer** - Financial logic, reconciliation, refunds, webhooks

### Operations & Quality
10. **SRE (Site Reliability)** - Monitoring, alerting, error handling, uptime
11. **DevOps Engineer** - CI/CD, deployments, Docker, secrets management
12. **QA Architect** - Test coverage, automation, regression, edge cases
13. **Performance Engineer** - N+1 queries, caching, pagination, timeouts

### Product & Risk
14. **FinOps/Cost Analyst** - Unbounded queries, resource usage, billing risks
15. **Release Manager** - Feature flags, rollback, progressive rollout
16. **Incident Commander** - Detection time, blast radius, recovery procedures

---

## 📋 PHASE 0: PROJECT RECONNAISSANCE

### 0.1 Identify Tech Stack
- [ ] Framework (Next.js, Express, Django, etc.)
- [ ] ORM (Prisma, TypeORM, Sequelize)
- [ ] Database (PostgreSQL, SQLite, MongoDB)
- [ ] Auth (NextAuth, Passport, Auth0, Clerk)
- [ ] Payments (Stripe, Razorpay, PayPal)
- [ ] Storage (S3, Azure Blob, local)
- [ ] Cache (Redis, Upstash, in-memory)
- [ ] Hosting (Vercel, AWS, GCP, self-hosted)

### 0.2 Map Project Structure
- [ ] List all directories with `list_dir`
- [ ] Count API routes
- [ ] Count page components
- [ ] Identify critical paths: auth, payments, admin, user data

### 0.3 Identify High-Value Targets
- [ ] Admin dashboards
- [ ] Payment flows
- [ ] User management
- [ ] File uploads
- [ ] API keys/secrets
- [ ] Cron jobs
- [ ] Webhooks

---

## 📁 PHASE 1: CONFIGURATION FILES AUDIT

### 1.1 Core Config Files
- [ ] `package.json`
  - Unused dependencies?
  - @types in dependencies (should be devDependencies)?
  - Outdated versions with CVEs?
  - Scripts expose debug commands?

- [ ] `tsconfig.json`
  - `strict: true`?
  - `noImplicitAny: true`?
  - `skipLibCheck` hiding issues?

- [ ] `eslint.config.*`
  - Are security rules enabled?
  - Are errors just warnings?
  - `no-explicit-any` enforced?

- [ ] `.env.example` / `env.example.md`
  - Live key format exposed (e.g., `rzp_live_` vs `rzp_test_`)?
  - Sensitive variable names revealed?
  - Default values dangerous?

### 1.2 Framework Config
- [ ] `next.config.ts` / `next.config.js`
  - Security headers (CSP, X-Frame-Options)?
  - Image remote patterns (allow `**` = dangerous)?
  - Redirects leak information?
  - Experimental features risk?

- [ ] `vercel.json`
  - All cron jobs scheduled?
  - Correct cron syntax?
  - Headers configured?

### 1.3 Docker & CI/CD
- [ ] `Dockerfile`
  - Valid RUN commands?
  - Secrets exposed in build?
  - Non-root user?

- [ ] `.github/workflows/*.yml`
  - Paths correct?
  - Tests run?
  - TypeScript check?
  - Secrets properly referenced?

- [ ] `docker-compose.yml`
  - Volumes expose host filesystem?
  - Ports publicly bound?

### 1.4 Test Config
- [ ] `playwright.config.ts` / `vitest.config.ts`
  - Tests actually run?
  - Coverage thresholds set?

---

## 🗄️ PHASE 2: DATABASE AUDIT

### 2.1 Schema Analysis (`schema.prisma` or equivalent)
- [ ] **Datasource**
  - Production DB or SQLite?
  - Uses `env("DATABASE_URL")` or hardcoded?

- [ ] **Money Fields**
  - Float used for currency? (MUST be Decimal/Int)
  - All price, amount, discount, commission fields checked

- [ ] **Unique Constraints**
  - Missing unique on: referral codes, promo codes, slots?
  - Booking slots allow duplicates?

- [ ] **Indexes**
  - Frequently queried fields indexed?
  - Foreign keys indexed?

- [ ] **Relations**
  - onDelete behavior correct (CASCADE vs RESTRICT)?
  - Orphan records possible?

- [ ] **Field Types**
  - Enums vs String for status fields?
  - Optional fields that should be required?

### 2.2 Migration Files
- [ ] Migration syntax matches production DB?
- [ ] Destructive migrations (DROP) reviewed?
- [ ] Data migrations handled?

---

## 🔐 PHASE 3: AUTHENTICATION AUDIT

### 3.1 Auth Configuration
- [ ] `lib/auth.ts` or auth config
  - JWT or Session strategy?
  - Token expiry reasonable?
  - Refresh token implemented?

- [ ] OAuth Providers
  - `allowDangerousEmailAccountLinking: true`? (Account takeover risk!)
  - Callback URLs validated?
  - State parameter used?

- [ ] Password Hashing
  - bcrypt with rounds >= 10?
  - argon2 preferred?
  - Plaintext passwords anywhere?

### 3.2 Middleware
- [ ] `middleware.ts`
  - Protects API routes or only pages?
  - Matcher patterns have gaps?
  - Auth check actually rejects?

### 3.3 Session & OTP
- [ ] OTP Storage
  - In-memory Map? (FAILS IN SERVERLESS!)
  - Database model exists but unused?
  - Redis/Upstash used?

- [ ] Brute-Force Protection
  - Attempt counting?
  - Account lockout?
  - Rate limiting on login/OTP?

- [ ] Password Reset
  - Token expiry?
  - One-time use?
  - Email verification?

### 3.4 Public Credential Exposure
- [ ] **Login Pages** - Demo credentials displayed publicly?
- [ ] **Test Files** - Hardcoded admin/user credentials?
- [ ] **Scripts** - Reset scripts with passwords?
- [ ] **Seed Files** - Exposed as API endpoints?

---

## 🌐 PHASE 4: API ROUTES DEEP SCAN

### 4.1 For EVERY Route, Check

**Authentication:**
- [ ] `getServerSession()` at function start?
- [ ] Session null check with 401 response?

**Authorization:**
- [ ] Role check for admin routes?
- [ ] Owner check for user resources?
- [ ] IDOR: User-controlled IDs validated against session?

**Input Validation:**
- [ ] Zod/Yup schema validation?
- [ ] Frontend and backend validation match?
- [ ] Error messages leak internals?

**Output:**
- [ ] Sensitive fields filtered?
- [ ] Consistent error format?

### 4.2 Route Category Specific Checks

#### `/api/admin/*`
- [ ] ALL protected by ADMIN role
- [ ] Pagination on list endpoints
- [ ] Admin can't ban themselves
- [ ] Settings stored in DB (not in-memory!)

#### `/api/cron/*`
- [ ] CRON_SECRET validation present
- [ ] Auth NOT commented out
- [ ] Consistent pattern across all crons
- [ ] Bounded queries (take/limit)
- [ ] All scheduled in vercel.json

#### `/api/payments/*`
- [ ] Webhook signature verification
- [ ] Idempotency implemented
- [ ] Double-booking prevention with transactions
- [ ] No simulated success on error
- [ ] Amount verification against order
- [ ] Refund logic handles edge cases

#### `/api/upload/*`
- [ ] Path traversal prevention (no `../`)
- [ ] File type validation (magic bytes, not just extension)
- [ ] Size limits enforced
- [ ] Malware scanning?
- [ ] Rate limiting

#### `/api/auth/*`
- [ ] Registration validates all fields
- [ ] Login rate limited
- [ ] Password validation matches frontend

#### `/api/debug/*` or `/api/seed/*`
- [ ] SHOULD NOT EXIST IN PRODUCTION
- [ ] If exists, requires ADMIN auth

#### `/api/user/*` or `/api/customer/*`
- [ ] User can only access OWN data
- [ ] Referral code queries correct field

### 4.3 HTTP Method Security
- [ ] GET routes don't mutate state
- [ ] State changes use POST/PATCH/DELETE
- [ ] Email approval links don't use GET

---

## ⚡ PHASE 5: SERVER ACTIONS AUDIT

### 5.1 All files in `app/actions/`
- [ ] **Every action has auth check**
  - `getServerSession()` called?
  - Role verification?

- [ ] **No test user creation**
  - Plaintext passwords?
  - "TODO: get from session" comments?

- [ ] **Proper error handling**
  - Errors exposed to client safely?
  - Generic messages for security issues?

---

## 📚 PHASE 6: LIBRARY CODE AUDIT

### 6.1 Core System Libraries

#### `lib/payments.ts`
- [ ] Error handling on API calls
- [ ] No simulated success on failure
- [ ] Timeout handling
- [ ] Retry logic safe

#### `lib/auth.ts`
- [ ] Token generation secure
- [ ] Session handling correct

#### `lib/rate-limit.ts`
- [ ] Uses Redis/Upstash (not in-memory!)
- [ ] Fallback behavior safe

#### `lib/idempotency.ts`
- [ ] Redis configured
- [ ] Fallback doesn't break functionality

#### `lib/email*.ts` / `lib/notifications.ts`
- [ ] Returns actual status (not always success)
- [ ] Async errors handled
- [ ] OTP not in email subject line

#### `lib/validation.ts`
- [ ] Matches frontend validation exactly
- [ ] Password requirements consistent

#### `lib/prisma.ts`
- [ ] Singleton pattern correct
- [ ] Consistent import (default vs named)

### 6.2 Business Logic Libraries

#### `lib/loyalty.ts` / `lib/gamification.ts`
- [ ] Points can't go negative
- [ ] Tier comparison uses correct logic (not string comparison!)
- [ ] N+1 queries avoided
- [ ] Transactions used for multi-step updates

#### `lib/marketplace.ts`
- [ ] Tier comparison numeric
- [ ] Stock/quantity race conditions handled
- [ ] Unimplemented features don't charge users

#### `lib/flashSales.ts`
- [ ] Eligibility check INSIDE transaction
- [ ] Race condition for slot claiming

#### `lib/analytics.ts`
- [ ] PII logged with consent?
- [ ] IP addresses tracked legally?

#### `lib/artistProtection.ts` (or similar)
- [ ] Decline logic handles refunds
- [ ] PII not logged to console

---

## 🖥️ PHASE 7: FRONTEND AUDIT

### 7.1 Page Components

#### Admin Pages
- [ ] Client-side role check before render?
- [ ] Server-side fetches protected?
- [ ] Mock data removed?

#### Auth Pages
- [ ] Demo credentials removed!
- [ ] Error messages don't leak info

#### Booking/Payment Pages
- [ ] No fallback IDs (e.g., "default-artist-id")
- [ ] Mock payment bypass removed
- [ ] Amount validated against server

### 7.2 Forms & Components
- [ ] IDOR via hidden fields (artistId in props)?
- [ ] Client validation matches server
- [ ] File uploads validated
- [ ] XSS prevention on user content

### 7.3 CSS & Assets
- [ ] No sensitive data in CSS comments
- [ ] No internal URLs exposed

---

## 🧪 PHASE 8: TEST COVERAGE AUDIT

### 8.1 E2E Tests
- [ ] Security tests exist AND run (not commented!)
- [ ] XSS tests implemented
- [ ] IDOR tests exist
- [ ] Auth bypass tests

### 8.2 Unit/Integration Tests
- [ ] Tests actually assert behavior (not just "function exists")
- [ ] Race condition tests
- [ ] Payment flow tests
- [ ] Error path tests

### 8.3 Test Data
- [ ] Hardcoded credentials in test files?
- [ ] Test data seeds exposed as API?
- [ ] Weak passwords in fixtures

### 8.4 CI/CD Pipeline
- [ ] Tests run in CI
- [ ] TypeScript check runs
- [ ] Paths in workflow files correct
- [ ] Build succeeds

---

## 🔧 PHASE 9: SCRIPTS & DEVOPS AUDIT

### 9.1 Scripts Folder
- [ ] Reset scripts don't hardcode passwords
- [ ] Passwords not logged to console
- [ ] DATABASE_URL not logged
- [ ] Debug scripts removed for production

### 9.2 Seed/Migration Scripts
- [ ] Not exposed as API endpoints
- [ ] Don't create weak passwords
- [ ] Consistent with production state

### 9.3 Build Logs
- [ ] Check for exposed secrets
- [ ] Error logs don't contain PII

---

## 🔍 PHASE 10: ADVANCED CHECKS

### 10.1 Race Conditions
- [ ] Payment + webhook handlers
- [ ] Booking slot claiming
- [ ] Flash sale enrollment
- [ ] Wallet balance updates
- [ ] Promo code usage counting

### 10.2 N+1 Query Hotspots
- [ ] Loops with individual DB calls
- [ ] Customer lists without pagination
- [ ] Leaderboard calculations
- [ ] Behavior detection loops

### 10.3 Serverless Compatibility
- [ ] No in-memory state for: OTP, rate limits, settings
- [ ] File uploads to cloud storage (not local)
- [ ] Redis/Upstash for shared state

### 10.4 Financial Logic
- [ ] Commission calculations consistent
- [ ] Wallet can't go negative
- [ ] Refund logic complete
- [ ] GST/tax handling correct
- [ ] Decimal precision maintained

### 10.5 Third-Party Integrations
- [ ] API keys rotatable
- [ ] Webhook signatures verified
- [ ] Rate limits handled
- [ ] Fallback on failure

---

## 📊 PHASE 11: REPORT GENERATION

### 11.1 Severity Categories

**CRITICAL (P0)** - Fix within hours
- Auth bypass
- Data exposure (PII leak)
- Financial loss possible
- Remote code execution
- SQL injection

**HIGH (P1)** - Fix within 1 day
- IDOR vulnerabilities
- Race conditions
- Business logic bypass
- Privilege escalation

**MEDIUM (P2)** - Fix within 1 week
- Performance issues
- Missing validation
- Inconsistent behavior
- Code quality issues

**LOW (P3)** - Fix in next sprint
- Code style
- Unused code
- Minor UX issues
- Documentation

### 11.2 Evidence Format

For each finding:
```markdown
**FINDING #[N]: [Title] ([file:line])**
```[language]
[exact code snippet]
```
- **Impact:** [What can go wrong]
- **Severity:** [CRITICAL/HIGH/MEDIUM/LOW]
- **Fix:** [Recommended solution]
```

### 11.3 Output Artifacts

1. **EXHAUSTIVE_AUDIT.md** - All findings with evidence
2. **FIX_ROADMAP.md** - Prioritized remediation
3. **COUNCIL_VERDICT.md** - Expert role verdicts (X REJECT, Y BLOCKERS)

---

## ✅ QUICK CHECKLIST FOR NEW AUDITS

```markdown
## [PROJECT NAME] Audit Checklist

### Phase 0: Recon
- [ ] Tech stack identified
- [ ] Structure mapped
- [ ] High-value targets listed

### Phase 1: Config
- [ ] package.json reviewed
- [ ] next.config checked
- [ ] env example audited
- [ ] CI/CD verified

### Phase 2: Database
- [ ] Schema analyzed
- [ ] Money fields checked
- [ ] Constraints verified

### Phase 3: Auth
- [ ] Auth config reviewed
- [ ] Middleware analyzed
- [ ] Public creds checked
- [ ] OTP storage verified

### Phase 4: API Routes
- [ ] All routes scanned
- [ ] IDOR checks complete
- [ ] Crons verified
- [ ] Payments audited

### Phase 5: Server Actions
- [ ] All actions have auth

### Phase 6: Libraries
- [ ] Core libs reviewed
- [ ] Business logic checked

### Phase 7: Frontend
- [ ] Pages secured
- [ ] Forms validated
- [ ] Mock data removed

### Phase 8: Tests
- [ ] Coverage analyzed
- [ ] CI/CD verified

### Phase 9: Scripts
- [ ] All scripts audited

### Phase 10: Advanced
- [ ] Race conditions checked
- [ ] N+1 queries found
- [ ] Financial logic verified

### Phase 11: Report
- [ ] Findings categorized
- [ ] Evidence locked
- [ ] Roadmap created
- [ ] Council verdict issued
```

---

## 🚀 TIPS FOR MAXIMUM DEPTH

1. **Use find_by_name** to discover ALL files of each type
2. **Use grep_search** to find patterns across codebase
3. **Check every route** - don't rely on naming conventions
4. **Follow imports** - one bad import can cascade
5. **Read commented code** - often reveals bypasses or TODOs
6. **Check both GET and POST handlers** in same file
7. **Verify "optional" actually means optional**
8. **Test error paths** - what happens when things fail?
9. **Question hardcoded values** - magic numbers are bugs waiting to happen
10. **Search for "TODO", "FIXME", "HACK"** - these are known issues

---

## 🔄 ITERATION PATTERN

After initial pass:
1. User says "go deeper" → Check remaining untouched areas
2. User says "still more" → Check CSS, migrations, seed files
3. User says "anything left" → Check scripts, test fixtures, comments
4. Continue until every file type examined

**Goal: 100+ findings with exact evidence**
