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
