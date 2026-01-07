---
description: Release and deployment mode. Automated packaging, versioning, and release.
---

# 🚀 EXHAUSTIVE DEVOPS WORKFLOW

**Expected Duration:** 2-8 hours per pipeline/release
**Output:** Automated, tested, reliable CI/CD pipelines

---

## 🎯 ABSOLUTE RULES FOR DEVOPS

1. **NEVER deploy directly to production** - always through pipeline
2. **ALWAYS have rollback capability** - every deploy must be reversible
3. **NEVER store secrets in code** - use vault/secrets manager
4. **ALWAYS test before deploy** - gate on test passage
5. **ALWAYS have staging environment** - mirror production
6. **NEVER skip code review** - PRs required for main
7. **ALWAYS version releases** - semantic versioning
8. **ALWAYS monitor deployments** - know immediately if broken

---

## 👥 EXPERT COUNCIL (12 ROLES)

1. **DevOps Lead** - Pipeline strategy
2. **CI Engineer** - Build automation
3. **CD Engineer** - Deployment automation
4. **Platform Engineer** - Infrastructure
5. **Security Engineer** - Secure pipelines
6. **SRE** - Reliability
7. **QA Engineer** - Test automation
8. **Release Manager** - Coordination
9. **Database Engineer** - Migrations
10. **Monitoring Expert** - Observability
11. **Config Manager** - Environment configs
12. **Cloud Engineer** - Cloud resources

---

## 📋 PHASE 0: REQUIREMENTS

### 0.1 Pipeline Assessment
- [ ] What needs to be built?
- [ ] What tests need to run?
- [ ] Where does it deploy?
- [ ] What's the release cadence?
- [ ] Who approves releases?

---

## 🔨 PHASE 1: CONTINUOUS INTEGRATION

### 1.1 Build Pipeline

```
Trigger (PR) → Lint → Test → Build → Scan
```

### 1.2 Build Checklist
- [ ] Dependency installation
- [ ] Linting (ESLint, Prettier)
- [ ] Type checking (TypeScript)
- [ ] Unit tests
- [ ] Integration tests
- [ ] Build artifacts
- [ ] Security scanning
- [ ] Coverage reports

### 1.3 Optimization
- [ ] Caching (node_modules, etc.)
- [ ] Parallel jobs
- [ ] Incremental builds
- [ ] Skip on no changes

---

## 🚢 PHASE 2: CONTINUOUS DEPLOYMENT

### 2.1 Deployment Pipeline

```
Merge → Build → Test → Deploy Staging → Smoke Test → Deploy Production
```

### 2.2 Deployment Strategies

| Strategy | When | Rollback |
|----------|------|----------|
| Rolling | Default | Redeploy previous |
| Blue-Green | Zero downtime | Switch DNS |
| Canary | Risk mitigation | Route away |
| Feature flags | Gradual rollout | Toggle off |

### 2.3 Deploy Checklist
- [ ] Environment configs
- [ ] Database migrations
- [ ] Secrets injection
- [ ] Health checks passing
- [ ] Smoke tests passing
- [ ] Monitoring verified
- [ ] Rollback tested

---

## 🔐 PHASE 3: SECURITY

### 3.1 Pipeline Security
- [ ] Secrets in vault, not env vars
- [ ] No secrets in logs
- [ ] Signed commits required
- [ ] Minimal permissions
- [ ] Audit logging

### 3.2 Artifact Security
- [ ] Dependency scanning
- [ ] Container scanning
- [ ] SAST (static analysis)
- [ ] License compliance

### 3.3 Runtime Security
- [ ] Secrets rotation
- [ ] Access control
- [ ] Network policies

---

## 📦 PHASE 4: VERSIONING

### 4.1 Semantic Versioning
- **MAJOR:** Breaking changes
- **MINOR:** New features
- **PATCH:** Bug fixes

### 4.2 Release Process
- [ ] Version bump
- [ ] Changelog generated
- [ ] Git tag created
- [ ] Release notes
- [ ] Artifacts published

---

## 🌍 PHASE 5: ENVIRONMENTS

### 5.1 Environment Strategy

| Environment | Purpose | Data |
|-------------|---------|------|
| Development | Local dev | Mock/seed |
| Staging | Pre-prod test | Sanitized copy |
| Production | Live | Real |

### 5.2 Configuration
- [ ] Environment-specific configs
- [ ] Feature flags per env
- [ ] Secrets per env
- [ ] Infrastructure parity

---

## 📊 PHASE 6: MONITORING

### 6.1 Deployment Monitoring
- [ ] Deployment frequency
- [ ] Lead time for changes
- [ ] Change failure rate
- [ ] Mean time to recovery (MTTR)

### 6.2 Alerts
- [ ] Deploy failure → Alert
- [ ] Post-deploy error spike → Alert
- [ ] Rollback triggered → Alert

---

## 📊 SEVERITY LEVELS

**CRITICAL:** Production deploy broken, secrets exposed
**HIGH:** Pipeline failure, blocking team
**MEDIUM:** Slow builds, flaky tests
**LOW:** Optimizations, improvements
