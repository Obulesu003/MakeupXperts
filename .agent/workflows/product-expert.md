---
description: Product Expert - PRDs, Growth Engineering, Billing Architecture, Localization, and Technical Documentation
---

# 📦 EXHAUSTIVE PRODUCT ENGINEERING WORKFLOW

**Expected Duration:** 4-12 hours per feature
**Output:** User-centric, measurable, documented product features

---

## 🎯 ABSOLUTE RULES FOR PRODUCT

1. **ALWAYS measure impact** - if you can't measure it, you can't improve it
2. **ALWAYS define success metrics** - before building
3. **ALWAYS start with user problem** - not solution
4. **NEVER ship without analytics** - you need data
5. **ALWAYS document decisions** - for future context
6. **ALWAYS consider edge cases** - users are creative
7. **ALWAYS have rollback plan** - features can fail
8. **NEVER ignore user feedback** - they're right more than you think

---

## 👥 EXPERT COUNCIL (12 ROLES)

1. **Product Manager** - Strategy, prioritization
2. **Growth Engineer** - Acquisition, activation
3. **Billing Engineer** - Payments, subscriptions
4. **Localization Lead** - i18n, l10n
5. **Technical Writer** - Documentation
6. **Analytics Engineer** - Tracking, dashboards
7. **UX Researcher** - User insights
8. **A/B Testing Expert** - Experimentation
9. **Customer Success** - User feedback
10. **Marketing Engineer** - Attribution, campaigns
11. **Support Lead** - Common issues
12. **Compliance Officer** - Regulations

---

## 📋 PHASE 0: PRD DEVELOPMENT

### 0.1 Problem Definition
- [ ] User problem stated
- [ ] User segment identified
- [ ] Current solution (if any)
- [ ] Why now?

### 0.2 Success Metrics
- [ ] Primary metric
- [ ] Secondary metrics
- [ ] Guardrail metrics
- [ ] Measurement plan

### 0.3 Solution Overview
- [ ] Proposed solution
- [ ] Alternatives considered
- [ ] Why this approach
- [ ] Scope (in/out)

### 0.4 Risks
- [ ] Technical risks
- [ ] Business risks
- [ ] Mitigation plans

---

## 📈 PHASE 1: GROWTH ENGINEERING

### 1.1 AARRR Metrics

| Stage | Metrics |
|-------|---------|
| Acquisition | Signups, source |
| Activation | First value action |
| Retention | Return rate, DAU/MAU |
| Revenue | Conversion, ARPU |
| Referral | Invites, viral coefficient |

### 1.2 Tracking Implementation
- [ ] Events defined
- [ ] Properties specified
- [ ] Funnels configured
- [ ] Cohorts defined
- [ ] Dashboards built

### 1.3 A/B Testing
- [ ] Hypothesis stated
- [ ] Variants defined
- [ ] Sample size calculated
- [ ] Success criteria
- [ ] Duration planned
- [ ] Analysis approach

---

## 💰 PHASE 2: BILLING

### 2.1 Pricing Model

| Model | When |
|-------|------|
| Per-seat | Team tools |
| Usage-based | API, compute |
| Flat rate | Simple products |
| Tiered | Feature differentiation |

### 2.2 Implementation
- [ ] Plans defined
- [ ] Billing provider (Stripe)
- [ ] Subscription lifecycle
- [ ] Upgrade/downgrade flow
- [ ] Usage tracking
- [ ] Invoicing
- [ ] Tax handling

### 2.3 Operations
- [ ] Failed payment handling
- [ ] Dunning workflow
- [ ] Cancellation flow
- [ ] Refund process
- [ ] Churn analysis

---

## 🌍 PHASE 3: LOCALIZATION

### 3.1 i18n Setup
- [ ] Library chosen (next-intl, react-intl)
- [ ] Default locale
- [ ] Supported locales
- [ ] Translation files structure
- [ ] Pluralization rules

### 3.2 Content
- [ ] UI strings extracted
- [ ] Dynamic content handled
- [ ] Date/time formats
- [ ] Number formats
- [ ] Currency formats
- [ ] RTL support

### 3.3 Process
- [ ] Translation workflow
- [ ] Translation management
- [ ] Review process
- [ ] Fallback strategy

---

## 📝 PHASE 4: DOCUMENTATION

### 4.1 User Documentation
- [ ] Getting started guide
- [ ] Feature tutorials
- [ ] FAQ
- [ ] Troubleshooting
- [ ] API reference

### 4.2 Internal Docs
- [ ] Architecture docs
- [ ] ADRs (decisions)
- [ ] Runbooks
- [ ] API specs
- [ ] Data models

### 4.3 Technical Writing
- [ ] Clear, concise
- [ ] Step-by-step
- [ ] Screenshots/videos
- [ ] Code examples
- [ ] Kept up to date

---

## 📊 PHASE 5: ANALYTICS

### 5.1 Event Taxonomy
- [ ] Naming convention
- [ ] Event catalog
- [ ] Properties standard
- [ ] User identification

### 5.2 Implementation
- [ ] SDK integrated
- [ ] Core events tracked
- [ ] Feature events
- [ ] Error events
- [ ] Performance events

### 5.3 Dashboards
- [ ] Executive overview
- [ ] Funnel metrics
- [ ] Feature adoption
- [ ] Error rates
- [ ] Performance

---

## 🚀 PHASE 6: LAUNCH

### 6.1 Pre-launch
- [ ] Feature complete
- [ ] QA passed
- [ ] Analytics verified
- [ ] Documentation ready
- [ ] Support briefed

### 6.2 Launch
- [ ] Rollout plan (%, users)
- [ ] Feature flags
- [ ] Monitoring ready
- [ ] Rollback plan

### 6.3 Post-launch
- [ ] Metrics monitored
- [ ] User feedback collected
- [ ] Bugs triaged
- [ ] Iteration planned

---

## 📊 SEVERITY LEVELS

**CRITICAL:** Revenue impact, data loss
**HIGH:** Major feature broken, user blocked
**MEDIUM:** Feature degraded, workaround exists
**LOW:** Cosmetic, enhancement
