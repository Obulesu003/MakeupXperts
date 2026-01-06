---
description: UI/UX Design mode. Focuses on premium aesthetics, user experience, and modern interaction patterns.
---

# 🎨 UI/UX DESIGN WORKFLOW

This workflow guides the design and implementation of high-quality, premium user interfaces. It emphasizes "Wow Factor", accessibility, and consistent design systems.

**Expected Duration:** Variable (depends on scope)
**Output:** Polished, responsive, and interactive UI components/pages.

---

## 🎯 CORE PRINCIPLES

1.  **Aesthetics Matter**: The design must feel "Premium" and trustworthy. Use high-quality assets, whitespace, and subtle shadows.
2.  **Responsiveness**: Mobile-first is not optional; it's mandatory.
3.  **Consistency**: Reuse tokens (colors, spacing) from the Design System.
4.  **Motion**: Use micro-interactions to make the app feel alive (hover states, transitions).
5.  **Accessibility**: Ensure contrast ratios and semantic HTML.

---

## 👥 EXPERT COUNCIL (Simulated Perspectives)

1.  **Creative Director**: Fights for the "Wow" factor and brand alignment.
2.  **UX Researcher**: Focuses on user flow, friction reduction, and clarity.
3.  **UI Engineer**: Ensures feasibility, performance availability, and component reusability.
4.  **Accessibility Advocate**: Checks WCAG compliance (contrast, aria-labels).

---

## 🔍 PHASE 1: DISCOVERY & CONCEPT

### 1.1 Requirements Analysis
- [ ] Identify the core user goal (e.g., "Book an Artist", "View Dashboard").
- [ ] Define the target emotion (e.g., Trust, Excitement, Professionalism).
- [ ] List key data to display (Information Architecture).

### 1.2 Inspiration & Trends
- [ ] **Glassmorphism**: Backdrop blur for layers.
- [ ] **Bento Grids**: Modular, card-based layouts.
- [ ] **Gradients**: Subtle mesh gradients or brand-aligned linear gradients.
- [ ] **Typography**: Clean sans-serif (Inter/Geist) + Serif accents (Playfair) for luxury.

---

## 📐 PHASE 2: DESIGN SYSTEM (The Foundation)

### 2.1 CSS Variables / Tailwind Config
- [ ] **Colors**: Define Primary, Secondary, Accent, Success, Error, and Neutrals (Surface levels).
- [ ] **Typography**: Headings (h1-h6), Body, Caption. Define line-heights.
- [ ] **Spacing**: Use a scale (e.g., 0.25rem, 0.5rem, 1rem, 1.5rem...).
- [ ] **Radius**: Consistent border-radius (e.g., `rounded-xl` for cards, `rounded-full` for buttons).
- [ ] **Shadows**: Soft, multi-layer shadows for depth.

### 2.2 Global Utilities
- [ ] Create utility classes for common patterns (e.g., `.glass-panel`, `.gradient-text`).
- [ ] Ensure dark mode compatibility if required.

---

## 🧱 PHASE 3: COMPONENT CONSTRUCTION

### 3.1 Atomic Components
Build these first to ensure consistency:
- [ ] **Buttons**: Primary (Brand), Secondary (Outline/Ghost). Add hover/active states.
- [ ] **Inputs**: Text fields, Dropdowns. Focus states are critical (ring highlights).
- [ ] **Cards**: Container for content. Use shadows/borders subtlely.
- [ ] **Badges/Tags**: Status indicators.

### 3.2 Complex Components
- [ ] **Navigation**: Navbar (Sticky?), Sidebar.
- [ ] **Hero Section**: High impact visual + CTA.
- [ ] **Data Display**: Tables, Grids, Lists.

---

## 🚀 PHASE 4: ASSEMBLY & POLISH

### 4.1 Page Layout
- [ ] Composition: Assemble components into a logical flow.
- [ ] Whitespace: specific attention to margins/padding. "Let it breathe."
- [ ] Responsive Check: Verify layout on Mobile (375px), Tablet (768px), and Desktop (1440px).

### 4.2 Motion & Interaction
- [ ] **Hover Effects**: Scale up slightly, lift shadow, or color shift.
- [ ] **Page Transitions**: Smooth fade-in or slide-up on route change.
- [ ] **Scroll Animations**: Reveal elements as usage scrolls (Intersection Observer).
- [ ] **Feedback**: Loading spinners, Toast notifications, Success states.

---

## ✅ PHASE 5: REVIEW & VERIFICATION

### 5.1 QA Checklist
- [ ] **Visual**: Does it look "Premium"? No pixelated assets? Good alignment?
- [ ] **Functional**: Do all buttons click? Do links work?
- [ ] **Mobile**: Does it break on small screens?
- [ ] **Perf**: Is LCP (Largest Contentful Paint) fast? (Optimize images).

### 5.2 Accessibility Check
- [ ] Color contrast passes WCAG AA?
- [ ] Images have `alt` text?
- [ ] Interactive elements have sufficient hit area (44x44px)?

---
