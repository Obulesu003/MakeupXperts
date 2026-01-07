---
description: Mobile Expert - iOS, Android, React Native, Flutter, and cross-platform development
---

# 📱 EXHAUSTIVE MOBILE DEVELOPMENT WORKFLOW

**Expected Duration:** 4-12 hours per feature
**Output:** Production-ready, tested mobile apps

---

## 🎯 ABSOLUTE RULES FOR MOBILE

1. **ALWAYS test on real devices** - simulators lie
2. **NEVER block the main thread** - 60fps required
3. **ALWAYS handle offline** - mobile is unreliable
4. **ALWAYS handle permissions** - gracefully
5. **NEVER store secrets in app** - can be decompiled
6. **ALWAYS optimize battery** - users hate drain
7. **ALWAYS handle deep links** - with validation
8. **NEVER trust client** - validate on server

---

## 👥 EXPERT COUNCIL (16 ROLES)

1. **iOS Lead** - Swift, UIKit, SwiftUI
2. **Android Lead** - Kotlin, Compose
3. **React Native Expert** - Cross-platform
4. **Flutter Expert** - Dart, widgets
5. **Mobile Architect** - Patterns, state
6. **UX Designer** - Mobile UX, gestures
7. **Performance Engineer** - FPS, battery, memory
8. **Security Engineer** - Mobile security
9. **QA Engineer** - Device testing
10. **Backend Engineer** - API integration
11. **DevOps Engineer** - CI/CD, distribution
12. **Analytics Engineer** - Mobile analytics
13. **Accessibility Expert** - Mobile a11y
14. **Push Notification Expert** - FCM, APNS
15. **Offline Expert** - Sync, caching
16. **App Store Expert** - Submission, review

---

## 📋 PHASE 0: REQUIREMENTS

- [ ] Platform targets (iOS, Android, both)
- [ ] Minimum OS versions
- [ ] Device types (phone, tablet)
- [ ] Offline requirements
- [ ] Push notification needs
- [ ] Background processing
- [ ] Deep linking

---

## 🏗️ PHASE 1: ARCHITECTURE

### 1.1 Pattern Selection
| Pattern | When |
|---------|------|
| MVVM | Most apps |
| MVI | Complex state |
| Clean | Large teams |
| BLoC | Flutter |

### 1.2 Navigation
- [ ] Stack navigation
- [ ] Tab navigation
- [ ] Deep link handling
- [ ] State restoration

### 1.3 State Management
- [ ] Local (component)
- [ ] Shared (feature)
- [ ] Global (app-wide)
- [ ] Server (API data)
- [ ] Persistent (storage)

---

## ⚡ PHASE 2: PERFORMANCE

### 2.1 Rendering
- [ ] 60fps maintained
- [ ] No jank
- [ ] List virtualization
- [ ] Image caching

### 2.2 Memory
- [ ] No memory leaks
- [ ] Image sizing appropriate
- [ ] Cache limits set

### 2.3 Network
- [ ] Request batching
- [ ] Caching strategy
- [ ] Offline support
- [ ] Progress indicators

### 2.4 Battery
- [ ] Background work minimal
- [ ] Location updates appropriate
- [ ] Wake locks avoided

---

## 📴 PHASE 3: OFFLINE

### 3.1 Storage
- [ ] Local database (SQLite, Realm)
- [ ] Secure storage for sensitive
- [ ] Cache invalidation
- [ ] Migration strategy

### 3.2 Sync
- [ ] Conflict resolution
- [ ] Background sync
- [ ] Queue management
- [ ] Retry logic

---

## 🔐 PHASE 4: SECURITY

### 4.1 Data Protection
- [ ] Keychain/Keystore for secrets
- [ ] Encrypted storage
- [ ] SSL pinning
- [ ] Root/jailbreak detection

### 4.2 Auth
- [ ] Biometric support
- [ ] Secure token storage
- [ ] Session management
- [ ] Logout clears data

### 4.3 Code Protection
- [ ] Obfuscation
- [ ] No secrets in bundle
- [ ] Secure WebViews

---

## ♿ PHASE 5: ACCESSIBILITY

- [ ] VoiceOver/TalkBack tested
- [ ] Dynamic type support
- [ ] Color contrast
- [ ] Touch targets ≥44pt
- [ ] Reduce motion support

---

## 🧪 PHASE 6: TESTING

### 6.1 Unit Testing
- [ ] Business logic
- [ ] ViewModels
- [ ] Utilities

### 6.2 UI Testing
- [ ] Critical flows
- [ ] Different devices
- [ ] Different OS versions

### 6.3 Manual Testing
- [ ] Real devices
- [ ] Different network conditions
- [ ] Permission flows
- [ ] Background/foreground

---

## 🚀 PHASE 7: DISTRIBUTION

### 7.1 Build
- [ ] Signing configured
- [ ] Environment configs
- [ ] Version numbering
- [ ] Build types (debug, release)

### 7.2 Store Submission
- [ ] Screenshots prepared
- [ ] App description
- [ ] Privacy policy
- [ ] Review guidelines compliance

---

## 📊 SEVERITY LEVELS

**CRITICAL:** Crash, security issue, data loss
**HIGH:** Major feature broken, ANR
**MEDIUM:** Minor feature issues, UI bugs
**LOW:** Polish, nice-to-have
