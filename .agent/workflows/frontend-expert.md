---
description: Frontend Expert - UI/UX, React/Vue/Angular, State Management, Performance, and Design Systems
---

# 🎨 EXHAUSTIVE FRONTEND ENGINEERING WORKFLOW

This workflow performs a **MAXIMUM-DEPTH** implementation and review of frontend systems.

**Expected Duration:** 4-12 hours per feature
**Output:** Production-ready, accessible, performant UI

---

## 🎯 ABSOLUTE RULES FOR FRONTEND

1. **NEVER skip accessibility** - all users deserve usable interfaces
2. **ALWAYS handle loading states** - users need feedback
3. **ALWAYS handle error states** - failures happen
4. **NEVER block the main thread** - responsiveness is key
5. **NEVER ship without mobile testing** - most users are mobile
6. **ALWAYS optimize images** - largest source of bloat
7. **NEVER ignore Core Web Vitals** - they affect SEO and UX
8. **ALWAYS secure against XSS** - frontend is attack surface

---

## 👥 EXPERT COUNCIL (16 ROLES)

### UI/UX
1. **UX Designer** - User flows, usability
2. **UI Designer** - Visual design, consistency
3. **Accessibility Specialist** - WCAG, screen readers
4. **Motion Designer** - Animations, transitions

### Engineering
5. **Principal Frontend Engineer** - Architecture, patterns
6. **React/Vue Specialist** - Framework patterns
7. **State Management Expert** - Data flow, caching
8. **Performance Engineer** - Bundle, rendering, vitals

### Quality
9. **QA Engineer** - Testing, edge cases
10. **Security Engineer** - XSS, CSRF
11. **Mobile Specialist** - Responsive, touch
12. **i18n Expert** - Internationalization

### Operations
13. **DevOps Engineer** - Build, deploy, CDN
14. **Analytics Engineer** - Tracking, A/B
15. **SEO Specialist** - Meta, structured data
16. **Design System Lead** - Components, tokens

---

## 📋 PHASE 0: RECONNAISSANCE

### 0.1 Requirements
- [ ] User stories understood
- [ ] Target users identified
- [ ] Devices/browsers defined
- [ ] Performance requirements
- [ ] WCAG level required
- [ ] Design system constraints
- [ ] Analytics needs

### 0.2 Design Review
- [ ] All states covered (loading, error, empty)
- [ ] Responsive breakpoints defined
- [ ] Interactions specified
- [ ] Edge cases considered

---

## 🧱 PHASE 1: COMPONENT ARCHITECTURE

### 1.1 Component Patterns

| Pattern | When | How |
|---------|------|-----|
| Presentational | Pure UI | Props in, JSX out |
| Container | Data logic | Wraps presentational |
| Compound | Related | Context + children |
| Custom Hook | Shared logic | Hook extraction |

### 1.2 Component Checklist
- [ ] Single responsibility
- [ ] TypeScript types complete
- [ ] Props documented
- [ ] Handles all states
- [ ] Accessible by default
- [ ] Testable

### 1.3 Props Design
- [ ] Types specific (not any)
- [ ] Unions for variants
- [ ] Required vs optional clear
- [ ] Defaults sensible

### 1.4 Hooks Checklist

**useState:**
- [ ] Prefer multiple small states
- [ ] Consider useReducer for complex

**useEffect:**
- [ ] Dependencies complete
- [ ] Cleanup function
- [ ] No infinite loops

**useMemo/useCallback:**
- [ ] Only when needed
- [ ] Profile before optimizing

---

## 🔄 PHASE 2: STATE MANAGEMENT

### 2.1 State Classification

| Type | Tool |
|------|------|
| Local | useState |
| Shared | Context/Zustand |
| Global | Zustand/Redux |
| Server | React Query |
| Form | React Hook Form |

### 2.2 Server State (React Query)
- [ ] Query keys include dependencies
- [ ] Stale time appropriate
- [ ] Error handling
- [ ] Loading states
- [ ] Invalidation on mutations

### 2.3 Form State
- [ ] Zod validation
- [ ] Error messages clear
- [ ] Submit disabled when invalid/loading
- [ ] Reset on success

---

## 🎨 PHASE 3: STYLING

### 3.1 Design Tokens
- [ ] Colors defined
- [ ] Typography scale
- [ ] Spacing scale (4/8/16px)
- [ ] Border radii
- [ ] Shadows
- [ ] Transitions
- [ ] Breakpoints
- [ ] Dark mode

### 3.2 Responsive Design
- [ ] Mobile-first
- [ ] Touch targets ≥44px
- [ ] No horizontal scroll
- [ ] Images responsive
- [ ] Tested on real devices

### 3.3 Animations
- [ ] Animate transform/opacity only
- [ ] Respect prefers-reduced-motion
- [ ] 60fps maintained

---

## ♿ PHASE 4: ACCESSIBILITY

### 4.1 WCAG Level AA
- [ ] Alt text for images
- [ ] Color contrast 4.5:1
- [ ] Keyboard navigable
- [ ] Focus visible
- [ ] Skip links
- [ ] Error identification
- [ ] Resize to 200%

### 4.2 Semantic HTML
- [ ] `<button>` for actions
- [ ] `<a>` for links
- [ ] Heading hierarchy
- [ ] Landmarks (nav, main)

### 4.3 Keyboard Navigation
- [ ] All interactive focusable
- [ ] Focus order logical
- [ ] Focus trap in modals
- [ ] Escape to close

### 4.4 Testing
- [ ] axe scan
- [ ] Keyboard-only test
- [ ] Screen reader test

---

## ⚡ PHASE 5: PERFORMANCE

### 5.1 Core Web Vitals

| Metric | Target |
|--------|--------|
| LCP | <2.5s |
| FID | <100ms |
| CLS | <0.1 |

### 5.2 Bundle Optimization
- [ ] Route-based splitting
- [ ] Dynamic imports
- [ ] Tree shaking
- [ ] Deps analyzed

### 5.3 Rendering
- [ ] React.memo where needed
- [ ] Virtualization for lists
- [ ] Debounce/throttle events

### 5.4 Assets
- [ ] WebP/AVIF images
- [ ] Lazy loading
- [ ] Responsive srcset
- [ ] Font subsetting
- [ ] font-display: swap

---

## 🧪 PHASE 6: TESTING

### 6.1 Strategy

| Layer | Tools |
|-------|-------|
| Unit | Vitest |
| Component | Testing Library |
| E2E | Playwright |

### 6.2 Component Testing
- [ ] Query by role (accessible)
- [ ] User interactions
- [ ] Loading/error states
- [ ] Edge cases

### 6.3 E2E Testing
- [ ] Critical flows (signup, purchase)
- [ ] Auth flow
- [ ] Error handling

---

## 🔐 PHASE 7: SECURITY

### 7.1 XSS Prevention
- [ ] No dangerouslySetInnerHTML with user input
- [ ] Sanitize HTML (DOMPurify)
- [ ] CSP configured

### 7.2 Auth
- [ ] Tokens in httpOnly cookies
- [ ] CSRF protection
- [ ] Route protection

---

## 📊 PHASE 8: MONITORING

- [ ] Error boundary
- [ ] Error reporting (Sentry)
- [ ] Analytics
- [ ] Core Web Vitals RUM
- [ ] Performance regression alerts

---

## 📊 SEVERITY LEVELS

**CRITICAL (P0):** App crashes, auth bypass, data exposure
**HIGH (P1):** Major feature broken, accessibility blocker
**MEDIUM (P2):** Minor issues, UI inconsistencies
**LOW (P3):** Polish, nice-to-have

---

## 🔄 ITERATION

1. "Review accessibility" → WCAG audit
2. "Review performance" → Lighthouse
3. "Review responsiveness" → Device test
4. "Review security" → XSS check
