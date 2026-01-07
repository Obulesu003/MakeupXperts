---
description: Integration Expert - OAuth, Payments, Email, SMS, Webhooks, and third-party API integrations
---

# 🔗 EXHAUSTIVE INTEGRATION WORKFLOW

**Expected Duration:** 2-8 hours per integration
**Output:** Reliable, tested, monitored integrations

---

## 🎯 ABSOLUTE RULES FOR INTEGRATIONS

1. **ALWAYS validate webhooks** - verify signatures
2. **ALWAYS handle rate limits** - with backoff
3. **ALWAYS have retry logic** - external fails
4. **NEVER log full credentials** - mask in logs
5. **ALWAYS have timeouts** - don't hang forever
6. **ALWAYS handle idempotency** - for payments especially
7. **NEVER trust external data** - validate schemas
8. **ALWAYS monitor integrations** - know when they fail

---

## 👥 EXPERT COUNCIL (12 ROLES)

1. **Integration Architect** - Patterns, reliability
2. **Payment Engineer** - Stripe, Razorpay, refunds
3. **OAuth Expert** - Auth flows, tokens
4. **Email Specialist** - Delivery, templates
5. **SMS/Messaging Expert** - Twilio, verification
6. **Webhook Engineer** - Event handling
7. **API Consumer Expert** - Rate limits, errors
8. **Security Engineer** - Credentials, validation
9. **Reliability Engineer** - Retries, circuits
10. **Monitoring Expert** - Alerting, dashboards
11. **QA Engineer** - Integration testing
12. **Compliance Officer** - Data handling, privacy

---

## 📋 PHASE 0: INTEGRATION ASSESSMENT

- [ ] What does the integration do?
- [ ] What's the API documentation?
- [ ] What auth is required?
- [ ] What rate limits exist?
- [ ] What's the SLA?
- [ ] What data is exchanged?
- [ ] What compliance applies?

---

## 💳 PHASE 1: PAYMENT INTEGRATIONS

### 1.1 Provider Setup
- [ ] API keys secured
- [ ] Test mode configured
- [ ] Webhook endpoints registered
- [ ] SSL enabled (required)

### 1.2 Payment Flow
- [ ] Create payment intent/order
- [ ] Handle payment confirmation
- [ ] Webhook processing
- [ ] Order state machine
- [ ] Idempotency keys

### 1.3 Webhook Handling
- [ ] Signature verification
- [ ] Idempotent processing
- [ ] State validation
- [ ] Retry handling
- [ ] Event logging

### 1.4 Refunds
- [ ] Full refund flow
- [ ] Partial refund flow
- [ ] Refund state tracking
- [ ] Balance reconciliation

### 1.5 Testing
- [ ] Test cards/accounts
- [ ] Success scenarios
- [ ] Failure scenarios
- [ ] Webhook replay

---

## 🔐 PHASE 2: OAUTH INTEGRATIONS

### 2.1 Setup
- [ ] Client ID/secret secured
- [ ] Redirect URIs configured
- [ ] Scopes defined
- [ ] State parameter used

### 2.2 Auth Flow
- [ ] Authorization URL
- [ ] Callback handling
- [ ] Token exchange
- [ ] Token storage (encrypted)
- [ ] Refresh handling

### 2.3 Token Management
- [ ] Expiry tracking
- [ ] Proactive refresh
- [ ] Error handling
- [ ] Revocation

---

## 📧 PHASE 3: EMAIL INTEGRATION

### 3.1 Setup
- [ ] ESP configured (SendGrid, Resend)
- [ ] Domain verified (SPF, DKIM, DMARC)
- [ ] Templates created

### 3.2 Sending
- [ ] Template rendering
- [ ] Personalization
- [ ] Unsubscribe links
- [ ] Bounce handling
- [ ] Rate limiting

### 3.3 Monitoring
- [ ] Delivery tracking
- [ ] Open/click tracking
- [ ] Bounce alerts
- [ ] Complaint handling

---

## 📱 PHASE 4: SMS/MESSAGING

### 4.1 Provider Setup
- [ ] Twilio/provider configured
- [ ] Phone numbers provisioned
- [ ] Messaging service created

### 4.2 Sending
- [ ] Template rendering
- [ ] OTP generation
- [ ] Rate limiting
- [ ] Cost tracking

### 4.3 Verification
- [ ] OTP storage (Redis, not in-memory!)
- [ ] Expiry handling
- [ ] Brute force protection
- [ ] Delivery confirmation

---

## 🪝 PHASE 5: WEBHOOK HANDLING

### 5.1 Endpoint Setup
- [ ] URL publicly accessible
- [ ] SSL configured
- [ ] Auth/signature verification
- [ ] Idempotency

### 5.2 Processing
- [ ] Queue for async processing
- [ ] Retry logic
- [ ] Dead letter handling
- [ ] Logging

### 5.3 Reliability
- [ ] Return 200 quickly
- [ ] Process async
- [ ] Handle duplicates
- [ ] Monitor failures

---

## 🔌 PHASE 6: API CONSUMPTION

### 6.1 Client Setup
- [ ] Base URL configured
- [ ] Auth headers
- [ ] Timeout configured
- [ ] Retry policy

### 6.2 Error Handling
| Status | Action |
|--------|--------|
| 429 | Backoff retry |
| 5xx | Retry with backoff |
| 4xx | Log, return error |
| Timeout | Retry once |

### 6.3 Rate Limiting
- [ ] Understand limits
- [ ] Track usage
- [ ] Backoff on 429
- [ ] Queue if needed

---

## 📊 PHASE 7: MONITORING

- [ ] Integration health dashboard
- [ ] Error rate alerting
- [ ] Latency tracking
- [ ] Cost tracking
- [ ] SLA tracking

---

## 📊 SEVERITY LEVELS

**CRITICAL:** Payment failures, auth broken
**HIGH:** Major integration failure, data sync issues
**MEDIUM:** Rate limit hits, minor failures
**LOW:** Performance issues, minor bugs
