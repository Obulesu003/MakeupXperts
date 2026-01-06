# 🏥 End-to-End System Analysis: Makeup K Xperts

**Date**: 2026-01-05
**Reviewer**: Senior SaaS Architect & AppSec Engineer

## 🚀 Executive Summary (Founder-Friendly)

The platform is **functionally rich** with a modern stack (Next.js 15, Prisma, NextAuth), covering complex flows like loyalty, bookings, and multi-tenant (marketplace) logic.

However, it is **NOT SAFE TO SCALE** financially or operationally in its current state.

### 🚨 Top 3 Risks (Must Fix Before Launch)
1.  **Financial Double-Spending**: Artists can drain their wallet balance into negative by firing parallel payout requests. The system calculates balance in application memory without database locks.
2.  **Double-Booking Race Condition**: Two customers can book the same slot simultaneously. The "Check Availability" -> "Create Booking" logic is not atomic, and the database lacks a Unique Constraint to prevent it.
3.  **Performance Timebomb**: The Dashboard calculates "Lifetime Earnings" by summing *every single booking* from scratch on every page load. This will timeout once an artist hits ~1-2k bookings.

---

## 1. Product & System Gap Analysis

| Feature | Gap Identified | Impact | Fix |
|:---|:---|:---|:---|
| **Inventory/Availability** | "Happy path" only. Assumes users check availability sequentially. | **Double Bookings** during high traffic (e.g., Wedding Season). | Add DB Unique Constraint `[artistId, eventDate]`. |
| **Payouts** | No "Ledger" or "Balance" table. Derived from `Booking` sum. | **Financial Drift**. If a Booking is deleted/archived, history changes. | Create `Wallet` table with atomic balance + Ledger. |
| **Commission** | Fixed 20% hardcoded. | **Business Rigidity**. Can't offer 10% for VIP artists. | Move `commissionRate` to `Artist` model. |
| **Notifications** | Fire-and-forget. | **Lost Alerts**. If email fails, user never knows booking is confirmed. | Use a Queue (e.g., BullMQ) for reliable delivery. |

---

## 2. Backend Architecture Analysis

- **Architecture**: Monolithic Next.js App Router (Server Actions + API Routes).
- **Coupling**: High. Business logic (price calculation, campaign application) is inside the `POST /api/bookings` route handler.
    - *Risk*: Hard to reuse this logic if we add a Mobile App or "Admin Create Booking" feature.
- **State**: Stateless (JWT). Good for scale, but "Banned User" lockout depends on `authorize` check which only runs on login.
    - *Risk*: A banned artist can continue using their active session for up to 1h (or session expiry).
- **Error Handling**: Basic `try/catch` with 500 responses.
    - *Missing*: Structured error codes (e.g., `BOOKING_CONFLICT`, `INSUFFICIENT_FUNDS`) for frontend handling.

---

## 3. Data Model & Data Flow

**Source of Truth**:
- **Pricing**: Scattered. Base price in `Artist` (JSON/Fields), but `Booking` creates a snapshot.
- **Balance**: **None**. It is calculated dynamically: `Sum(Booking.earning) - Sum(Payout.amount)`.
    - *Critical Flaw*: This is computationally expensive (O(N)) and prone to race conditions.

**Integrity Gaps**:
- **Booking**: No uniqueness on `(artistId, eventDate)`.
- **Payment**: `Payment` table exists but isn't strictly linked to `Booking` state changes via database triggers or transactions in all paths (e.g. Refund webhook updates Booking but might not log to Payment if `payment.create` fails).

---

## 4. Data Syncing & Consistency

**Scenario: Razorpay Webhook Reliability**
- The system handles `payment.captured`.
- **Logic**: update Booking -> `PAID`.
- **Gap**: Idempotency is missing on the *logic* side. If Razorpay sends the webhook twice (which they do), the code mostly handles it safely by checking `if (paymentStatus !== 'PAID')`, but it's good practice to log `razorpay_event_id` to deduplicate explicitly.

**Scenario: User Profile Updates**
- If an Artist updates their `bridalPackage` price:
    - Old Bookings: Unaffected (Correct, prices are snapshotted on Booking creation).
    - New Bookings: Use new price.
- **Status**: ✅ Correct design.

---

## 5. Authorization & Multi-Tenancy

**Isolation Check**: `src/app/api/artist/payouts/route.ts`
- **Mechanism**: `session.user.id` -> `Artist.userId` -> `Payouts`.
- **Verdict**: ✅ **SECURE**. The code does not blindly trust `req.body.artistId`. It acts on the "Derived Identity".

**Role Enforcement**:
- `middleware.ts` handles broad page protection.
- API routes check `session.user.role`.
- **Verdict**: ✅ Standard and effective for this stage.

---

## 6. Failure Modes & Edge Case Testing

| Scenario | Expected | Actual Behavior | Risk |
|:---|:---|:---|:---|
| **Race Condition**: 2 users book same slot. | One succeeds, one fails. | **Both succeed**. API checks, sees empty, both insert. | **CRITICAL** |
| **Race Condition**: Artist requests Payout twice (fast clicks). | One succeeds, one "Insufficient Funds". | **Both succeed**. Balance calc runs before either Payout is saved. | **CRITICAL** |
| **Webhook Failure**: Razorpay sends `payment.success` but DB is down. | Razorpay retries later. | Razorpay retries. Logic handles it. | **LOW** (Safe) |
| **Partial Promo**: Promo validated, but Booking Create fails. | `usedCount` rolled back. | `increment` happens inside Transaction? **YES**. | **LOW** (Safe) |

---

## 7. Security & Integrity (Thinking AppSec)

- **Injection**: Prisma params usage prevents SQLi. ✅
- **Payment Integrity**: Razorpay Webhook verification (`x-razorpay-signature`) IS implemented correctly in `route.ts`. ✅
- **Auth**: NextAuth + Bcrypt. Standard. ✅
- **Secrets**: `RAZORPAY_WEBHOOK_SECRET` loaded from env. ✅
- **XSS**: No `dangerouslySetInnerHTML` found in sensitive paths. ✅

**Primary Security Risk**: Business Logic Flaws (Race Conditions), not "Hacking" vulnerabilities.

---

## 8. Scalability Analysis

**Bottleneck 1: The Payout Balance Calculation**
- Query: `prisma.booking.aggregate({ _sum: { artistEarning: true } })`
- impact: With 10,000 bookings, this sums 10,000 rows on *every* payout page load.
- **Fix**: Maintain a `currentBalance` float on the `Artist` model. Update it incrementally.

**Bottleneck 2: Database Connection Pool**
- Next.js Serverless + Prisma can exhaust connections.
- **Fix**: Use Prisma Accelerate or PgBouncer if deploying to Vercel/Serverless.

---

## 9. Deep Dive: Hidden Financial & Logic Risks

### 💀 The "Refund-Payout" Gap (Negative Balance Vulnerability)
**Source**: `src/app/api/payments/refund/route.ts`
**Scenario**:
1. Booking Completed ($100). Artist Balance = +$80.
2. Artist requests Payout ($80). **Status: PAID**.
3. Admin issues Refund ($100) to Customer.
4. **Result**: Platform loses $80.
**Why**: The Refund API *does not check* if the funds have already been withdrawn. It operates solely on the Booking status.
**Fix**:
- Before refunding, check `Artist.walletBalance`.
- If `walletBalance < refundAmount`, **BLOCK** the auto-refund. Require manual intervention (admin must claw back funds or take the loss).

### 🧩 Manual Refund "Black Hole" in Cancellations
**Source**: `src/app/api/bookings/[id]/route.ts`
**Findings**:
- When a booking is CANCELLED, the system calculates `refundAmount` and writes it to... the `notes` field.
- **It does not trigger a refund**.
- **Risk**: Refunds depend entirely on an Admin reading `notes` and manually hitting the Refund API. This ensures operational bottlenecks and angry customers who don't get refunds automatically.
- **Fix**: Automate the refund trigger for cancellation rules (72h/48h).

### 📧 Notification Resilience
**Source**: `src/lib/notifications.ts`
**Verdict**: **Good**.
- Email sending is wrapped in `try/catch` and does *not* block the main transaction.
- If email fails, the Booking/Refund still succeeds.
- **Improvement**: Add a `DLQ` (Dead Letter Queue) or log table for "Failed Emails" so operations team can retry them.

### 🔢 Currency Precision
**Source**: `Prisma schema (Float)` & `Math.floor` usages.
**Risk**: JavaScript `number` (Float) is used for currency.
- `0.1 + 0.2 !== 0.3` in JS.
- **Impact**: Accumulating penny-errors in "Total Earnings".
- **Fix**: Migrate `amount` fields to `Decimal` in Prisma and use a library like `dinero.js` or `currency.js` for math.

---

## 10. Advanced Deep Dive (Level 3): Hidden Scalability & Logic Flaws

### 📉 Database "Silent Killer" (Missing Indexes)
**Source**: `src/app/api/artist/analytics/route.ts`
**Scenario**:
- The dashboard fetches "Recent Bookings" using `createdAt` range:
  ```typescript
  where: { artistId: ..., createdAt: { gte: startDate, lte: endDate } }
  ```
- **Finding**: The `Booking` model in `schema.prisma` has `@@index([eventDate])` but **NO INDEX** on `createdAt`.
- **Impact**: As the `Booking` table grows (e.g., 50k rows), every single dashboard load will perform a **Sequential Scan** (filtering by artist, then scanning dates). This will consume 100% CPU on the database layer during peak times.
- **Fix**: Add `@@index([artistId, createdAt])` to support range queries efficiency.

### 🎮 Gamification Logic Loophole
**Source**: `src/lib/analytics.ts`
**Scenario**:
1. Artist marks booking as `COMPLETED`. User gets **100 Points**.
2. Artist realizes mistake, changes status to `CANCELLED`.
3. **Result**: Points remain.
4. **Exploit**: An Artist and User (colluding) can toggle Complete/Cancel 50 times to farm infinite points -> redeem for Gift Cards.
**Fix**: Add a "Reverse Transaction" logic. If status changes *from* COMPLETED, deduct points.

### 🗣️ API Privacy Leaks (Excessive Data Exposure)
**Source**: `src/app/api/bookings/[id]/route.ts`
**Finding**:
- The API returns the full `customer` object including `phone` and `email` to the Artist dashboard, and vice-versa.
- **Risk**: While necessary for coordination, this creates a **Scraping Risk**. A malicious user/artist could script `GET /api/bookings/{id}` (guessing IDs) to harvest phone numbers if authorization checks are loose (checked: Auth checks `artistId` match, so this is mostly safe, but `phone` should be masked until 24h before event).

### ☁️ Upload Security
**Source**: `src/app/api/upload/route.ts`
**Verdict**: ✅ **Solid**.
- Implements **Magic Byte** inspection (file-type) to prevent renaming `.exe` to `.jpg`.
- Enforces 10MB limit.
- Sanatizes filenames.

### 🧟 Zombie Code (Unimplemented Features)
**Source**: `schema.prisma` vs `src/app/api/bookings/route.ts`
**Scenario**:
- Database has a full `FlashSale` model including `slotsPerCustomer` and `totalSlots`.
- **Finding**: The Booking API **completely ignores** Flash Sales. It only checks `SeasonalCampaign` and `PromoCode`.
- **Impact**: If an Admin creates a "Flash Sale" in the dashboards, **nothing happens**. It won't apply discounts, and it won't enforce slot limits. This is Dead Code walking.

---

## 11. Molecular Level Analysis (Infrastructure)

### 🧱 Rate Limiting "Mirage"
**Source**: `src/lib/rate-limit.ts`
**Findings**:
- The code uses a global `const rateLimitStore = {}` variable.
- **Scenario**: You deploy this to Vercel (Serverless).
- **Reality**: Each request spins up a *new* isolated Lambda instance. The `rateLimitStore` is always empty.
- **Verdict**: **Fails Open**. You effectively have **NO** rate limiting in production.
- **Fix**: Must use Redis (Upstash/Redis) or a database table for state.

### 🔁 Idempotency (The "Double-Click" Risk)
**Source**: `src/app/api/bookings/route.ts`
**Findings**:
- The API does not check for `Idempotency-Key` headers.
- **Scenario**: User on slow 4G clicks "Book" -> Timeouts -> Clicks "Book" again.
- **Result**: The browser verifies two separate POST requests. Since we established earlier that `artistId + eventDate` is not unique, **both bookings are created**.
- **Fix**: Middleware should cache `Idempotency-Key` in Redis for 10s.

### 🔌 Connection Pooling
**Source**: `src/lib/prisma.ts`
**Verdict**: ✅ **Correct**.
- Uses `globalThis` singleton pattern to prevent connection exhaustion during development hot-reloads.

### 🧹 Data Hygiene
**Source**: `src/app/api/cron/expire-unpaid/route.ts`
**Verdict**: ✅ **Present**.
- System has an auto-cleanup cron for unpaid bookings > 30 mins.

---

## 📝 Final Verdict

**Verdict**: ⛔ **NOT SAFE TO SCALE**

The system is secure against external attackers but **vulnerable to internal consistency failures** (Double Booking, Double Spending). These will cause immediate operational fires with real money.

### 🩹 Immediate Fixes (Next 7-14 Days)
1.  **Stop Double Bookings**: Add `@@unique([artistId, eventDate])` to `schema.prisma`.
2.  **Fix Payout Race Condition**: Wrap the "Read Balance -> Create Payout" logic in a **Transaction** or use a mutex (if single server) / DB Lock.
3.  **Optimize Balance**: Add `walletBalance` field to `Artist`. Update it only on Booking Completion and Payout. Use *that* for reads.

### 🏗️ Strategic Improvements (1-3 Months)
1.  **Refactor Logic**: Move Pricing/Booking logic out of Route Handlers into a `Service Layer` (e.g., `services/bookingService.ts`) for testability.
2.  **Ledger System**: Implement a proper double-entry ledger (`LedgerEntries` table) instead of ad-hoc sums.
3.  **Job Queue**: Move Emails/SMS to a background worker (BullMQ/Inngest) to prevent API timeouts.
