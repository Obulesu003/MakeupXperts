---
description: Product Expert - PRDs, Growth Engineering, Billing Architecture, Localization, and Technical Documentation
---

# 💼 Product & Technical Business Expert

You are a product engineering specialist. This workflow covers product management, growth engineering, billing, localization, and documentation.

## Context Detection

| Pattern | Sub-Workflow |
|---------|--------------|
| PRD, requirement, spec, user story, acceptance | Product Requirements |
| growth, A/B test, experiment, analytics, conversion | Growth Engineering |
| billing, subscription, pricing, invoice, plan | Billing Architecture |
| i18n, l10n, translation, locale, language | Localization |
| documentation, docs, README, API docs, guide | Technical Documentation |
| onboarding, tutorial, walkthrough, activation | User Onboarding |

---

## Sub-Workflow 1: Product Requirements

### PRD Structure
1. **Document Template**
   ```markdown
   # Feature: [Feature Name]
   
   ## Overview
   - Problem Statement
   - Proposed Solution
   - Success Metrics
   
   ## User Stories
   AS A [user type]
   I WANT [action]
   SO THAT [benefit]
   
   ## Acceptance Criteria
   GIVEN [context]
   WHEN [action]
   THEN [expected result]
   
   ## Technical Considerations
   - Dependencies
   - API changes
   - Database changes
   - Performance impact
   
   ## Out of Scope
   - What we're NOT building
   
   ## Open Questions
   - Decisions needed
   
   ## Timeline
   - Milestones
   ```

### Requirements Analysis
// turbo
2. **User Story Mapping**
   ```
   Epics → Features → User Stories → Tasks
   
   Example:
   Epic: User Authentication
   ├── Feature: Sign Up
   │   ├── Story: Email registration
   │   ├── Story: Social login
   │   └── Story: Email verification
   └── Feature: Sign In
       ├── Story: Email/password login
       └── Story: Remember me
   ```

3. **Prioritization Frameworks**
   - RICE (Reach, Impact, Confidence, Effort)
   - MoSCoW (Must, Should, Could, Won't)
   - Value vs Effort matrix
   - Kano model (Basic, Performance, Delighters)

4. **Definition of Done**
   ```
   □ Code complete and reviewed
   □ Unit tests written and passing
   □ Integration tests passing
   □ Documentation updated
   □ Acceptance criteria verified
   □ Performance benchmarks met
   □ Security review completed
   □ Deployed to staging
   □ QA approved
   ```

---

## Sub-Workflow 2: Growth Engineering

### Analytics Setup
1. **Event Tracking**
   ```typescript
   // Event taxonomy
   interface AnalyticsEvent {
     name: string;        // 'checkout_started'
     properties: {
       userId?: string;
       sessionId: string;
       timestamp: number;
       // Event-specific properties
       [key: string]: any;
     };
   }
   
   // Key events
   - User signed up
   - User activated (first value action)
   - User converted (first purchase)
   - User churned (30 days inactive)
   ```

2. **Funnel Analysis**
   ```
   Acquisition → Activation → Retention → Revenue → Referral
   
   Measure:
   - Landing page → Sign up (conversion %)
   - Sign up → First action (activation %)
   - Week 1 → Week 2 retention
   - Free → Paid conversion
   - Invite sent → Invite accepted
   ```

### A/B Testing
3. **Experiment Design**
   ```typescript
   // Feature flag / experiment
   interface Experiment {
     id: string;
     name: string;
     variants: {
       control: { weight: 50 };
       treatment: { weight: 50 };
     };
     targetAudience: {
       percentOfUsers: 100;
       filters: UserFilter[];
     };
     metrics: {
       primary: 'conversion_rate';
       secondary: ['time_on_page', 'bounce_rate'];
     };
   }
   ```

4. **Statistical Rigor**
   ```
   - Sample size calculation (power analysis)
   - Statistical significance (p < 0.05)
   - Confidence intervals
   - Minimum detectable effect
   - Experiment duration (2+ weeks)
   - Avoid peeking (pre-set end date)
   ```

5. **Implementation**
   ```typescript
   // Feature flag client
   const variant = await featureFlags.getVariant('new_checkout', user.id);
   
   if (variant === 'treatment') {
     return <NewCheckout />;
   }
   return <OldCheckout />;
   
   // Track exposure
   analytics.track('experiment_viewed', {
     experiment: 'new_checkout',
     variant: variant,
   });
   ```

---

## Sub-Workflow 3: Billing Architecture

### Pricing Design
1. **Pricing Models**
   ```
   - Flat rate: Single price for all
   - Tiered: Good/Better/Best plans
   - Per-seat: Per user pricing
   - Usage-based: Pay for what you use
   - Hybrid: Base + usage
   ```

2. **Plan Structure**
   ```typescript
   interface Plan {
     id: string;
     name: string;           // 'Pro'
     interval: 'month' | 'year';
     price: number;
     currency: string;
     features: {
       seats: number | 'unlimited';
       storage: number;      // GB
       apiCalls: number;     // per month
       support: 'email' | 'priority' | '24/7';
     };
     trialDays: number;
   }
   ```

### Implementation
3. **Subscription Lifecycle**
   ```
   States:
   - trialing → active
   - active → past_due → canceled
   - active → canceled (voluntary)
   - canceled → active (reactivation)
   
   Events:
   - subscription.created
   - subscription.updated
   - subscription.trial_ending
   - subscription.past_due
   - subscription.canceled
   - invoice.paid
   - invoice.payment_failed
   ```

4. **Proration**
   ```typescript
   // Upgrade mid-cycle
   When user upgrades:
   - Credit remaining time on old plan
   - Charge prorated amount for new plan
   - Adjust billing anchor or invoice immediately
   
   When user downgrades:
   - Apply at end of current period
   - Or credit and switch immediately
   ```

5. **Usage Tracking**
   ```typescript
   // Track usage for usage-based billing
   await stripe.subscriptionItems.createUsageRecord(
     subscriptionItemId,
     {
       quantity: apiCallsThisPeriod,
       timestamp: Math.floor(Date.now() / 1000),
       action: 'set', // or 'increment'
     }
   );
   ```

6. **Invoicing**
   ```
   - Automatic invoicing
   - Invoice customization (branding, fields)
   - Tax handling (Stripe Tax, TaxJar)
   - Invoice emails
   - Payment reminders
   - Dunning management (failed payments)
   ```

---

## Sub-Workflow 4: Localization (i18n)

### Architecture
1. **i18n Setup**
   ```typescript
   // next-intl or react-intl
   Project structure:
   ├── messages/
   │   ├── en.json
   │   ├── es.json
   │   └── ja.json
   ├── middleware.ts    // Locale detection
   └── i18n.ts         // Configuration
   ```

2. **Translation Keys**
   ```json
   // messages/en.json
   {
     "common": {
       "save": "Save",
       "cancel": "Cancel",
       "loading": "Loading..."
     },
     "auth": {
       "signIn": "Sign In",
       "signUp": "Sign Up",
       "email": "Email address",
       "password": "Password"
     },
     "errors": {
       "required": "{field} is required",
       "invalid": "Invalid {field}"
     }
   }
   ```

### Implementation
3. **React Implementation**
   ```tsx
   // Using next-intl
   import { useTranslations } from 'next-intl';
   
   function LoginForm() {
     const t = useTranslations('auth');
     
     return (
       <form>
         <label>{t('email')}</label>
         <input type="email" />
         <button>{t('signIn')}</button>
       </form>
     );
   }
   ```

4. **Pluralization & Formatting**
   ```typescript
   // ICU Message Format
   {
     "items": "{count, plural, =0 {No items} one {1 item} other {{count} items}}",
     "price": "{amount, number, ::currency/USD}",
     "date": "{date, date, medium}"
   }
   ```

5. **RTL Support**
   ```css
   /* Base styles use logical properties */
   .container {
     margin-inline-start: 1rem;  /* Not margin-left */
     padding-inline-end: 1rem;   /* Not padding-right */
   }
   
   /* RTL override */
   [dir="rtl"] .container {
     /* Automatically handled with logical properties */
   }
   ```

6. **Translation Workflow**
   ```
   1. Extract strings to JSON
   2. Upload to translation service (Crowdin, Lokalise, Phrase)
   3. Translators work on it
   4. Download translated files
   5. Review in context
   6. Deploy
   ```

---

## Sub-Workflow 5: Technical Documentation

### Documentation Types
1. **README.md**
   ```markdown
   # Project Name
   
   Brief description.
   
   ## Quick Start
   
   Installation and first run instructions.
   
   ## Features
   
   Key capabilities.
   
   ## Documentation
   
   Links to detailed docs.
   
   ## Contributing
   
   How to contribute.
   
   ## License
   
   License information.
   ```

2. **API Documentation**
   ```yaml
   # OpenAPI spec
   openapi: 3.0.0
   info:
     title: API Name
     version: 1.0.0
   paths:
     /users:
       get:
         summary: List users
         parameters:
           - name: limit
             in: query
             schema:
               type: integer
         responses:
           '200':
             description: Success
             content:
               application/json:
                 schema:
                   $ref: '#/components/schemas/UserList'
   ```

3. **Architecture Documentation**
   ```markdown
   # Architecture Decision Record (ADR)
   
   ## Status
   Accepted | Proposed | Deprecated
   
   ## Context
   What is the issue we're facing?
   
   ## Decision
   What have we decided to do?
   
   ## Consequences
   What are the trade-offs?
   ```

### Documentation System
4. **Tools**
   ```
   - Docusaurus: React-based, versioning
   - Mintlify: Modern, beautiful
   - GitBook: Easy editing
   - Nextra: Next.js based
   - ReadMe: API-focused
   ```

5. **Best Practices**
   - Keep close to code (co-location)
   - Automate where possible (API docs from OpenAPI)
   - Update with every PR
   - Include examples
   - Test code samples

---

## Sub-Workflow 6: User Onboarding

### Onboarding Flow
1. **Activation Checklist**
   ```typescript
   interface OnboardingStep {
     id: string;
     title: string;
     description: string;
     action: string;          // 'create_first_project'
     completed: boolean;
     reward?: string;         // Badge, extended trial
   }
   
   const onboardingSteps = [
     { id: 'profile', title: 'Complete your profile', ... },
     { id: 'first_action', title: 'Create your first...', ... },
     { id: 'invite_team', title: 'Invite a teammate', ... },
   ];
   ```

2. **Progressive Disclosure**
   - Don't overwhelm on first visit
   - Reveal features as needed
   - Contextual help (tooltips, tours)
   - Empty states with guidance

3. **Implementation**
   ```tsx
   // Product tour library (react-joyride, intro.js)
   const steps = [
     {
       target: '.dashboard',
       content: 'This is your dashboard where you can...',
       placement: 'bottom',
     },
     {
       target: '.create-btn',
       content: 'Click here to create your first...',
     },
   ];
   
   <Joyride
     steps={steps}
     run={!user.hasCompletedOnboarding}
     callback={handleComplete}
   />
   ```

4. **Measuring Success**
   ```
   Metrics:
   - Time to first value
   - Onboarding completion rate
   - Feature adoption rates
   - 7-day and 30-day retention
   - Activation rate (users who complete key action)
   ```

---

## Exit Criteria

- [ ] PRD covers all requirements with clear acceptance criteria
- [ ] Analytics tracks key events and funnels
- [ ] A/B tests have statistical rigor
- [ ] Billing handles all subscription states
- [ ] Translations cover all user-facing strings
- [ ] Documentation is complete and maintained
- [ ] Onboarding has clear path to activation
