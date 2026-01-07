---
description: Security Expert - Pentesting, Compliance, Authentication, Secrets Management, and Threat Modeling
---

# 🔐 EXHAUSTIVE SECURITY WORKFLOW

This workflow performs a **MAXIMUM-DEPTH** security implementation and review.

**Expected Duration:** 4-12 hours per security domain
**Output:** Hardened, compliant, documented security posture

---

## 🎯 ABSOLUTE RULES FOR SECURITY

1. **NEVER store secrets in code** - use secret managers
2. **NEVER trust user input** - validate and sanitize everything
3. **ALWAYS use parameterized queries** - prevent injection
4. **ALWAYS encrypt in transit** - TLS everywhere
5. **ALWAYS encrypt at rest** - for sensitive data
6. **NEVER log secrets or PII** - audit your logs
7. **ALWAYS rate limit** - prevent brute force
8. **ALWAYS have MFA** - for sensitive operations
9. **ALWAYS audit access** - know who accessed what
10. **NEVER skip security testing** - pentest before launch

---

## 👥 EXPERT COUNCIL (16 ROLES)

### Offensive Security
1. **Penetration Tester** - Find vulnerabilities
2. **Red Team Lead** - Attack simulation
3. **Bug Bounty Hunter** - External perspective
4. **Social Engineering Expert** - Human factors

### Defensive Security
5. **AppSec Engineer** - Application security
6. **Security Architect** - Design patterns
7. **SOC Analyst** - Detection, response
8. **Incident Responder** - Breach handling

### Identity & Access
9. **IAM Specialist** - Roles, policies
10. **Cryptography Expert** - Encryption, hashing
11. **Secrets Manager** - Credential handling
12. **Authentication Engineer** - Auth flows

### Compliance
13. **Compliance Officer** - GDPR, SOC2, HIPAA
14. **Privacy Engineer** - Data protection
15. **Audit Specialist** - Evidence, controls
16. **Risk Analyst** - Threat modeling

---

## 📋 PHASE 0: THREAT MODELING

### 0.1 Identify Assets
- [ ] What data do we have?
- [ ] What's most valuable?
- [ ] What's most sensitive (PII, financial)?
- [ ] What are the crown jewels?

### 0.2 STRIDE Analysis

| Threat | Question | Example |
|--------|----------|---------|
| Spoofing | Can attacker impersonate? | Stolen creds |
| Tampering | Can attacker modify? | SQL injection |
| Repudiation | Can attacker deny actions? | Missing logs |
| Information Disclosure | Can data leak? | Exposed API |
| Denial of Service | Can service be disrupted? | DDoS |
| Elevation of Privilege | Can attacker escalate? | Broken auth |

### 0.3 Attack Surface
- [ ] Public endpoints listed
- [ ] Authentication flows mapped
- [ ] File upload points identified
- [ ] Third-party integrations
- [ ] Admin interfaces

---

## 🔐 PHASE 1: AUTHENTICATION

### 1.1 Password Security
- [ ] bcrypt with cost ≥ 12 (or argon2id)
- [ ] Minimum 8 chars, no max < 128
- [ ] Check against breached passwords
- [ ] Rate limit login attempts
- [ ] Account lockout after failures

### 1.2 Session Management
- [ ] Session ID cryptographically random
- [ ] httpOnly, Secure, SameSite cookies
- [ ] Regenerate ID on auth
- [ ] Absolute timeout (24h)
- [ ] Idle timeout (30min)

### 1.3 JWT EXHAUSTIVE
- [ ] Sign with RS256 or EdDSA
- [ ] Short expiry (15-60 min)
- [ ] Refresh tokens in httpOnly cookie
- [ ] Validate all claims (iss, aud, exp)
- [ ] No sensitive data in payload

### 1.4 MFA
- [ ] TOTP support
- [ ] Backup codes (hashed)
- [ ] Rate limit attempts
- [ ] Recovery flow secure

### 1.5 OAuth/OIDC
- [ ] State parameter verified
- [ ] PKCE for public clients
- [ ] Token validation proper
- [ ] NO allowDangerousEmailAccountLinking!

---

## 🛡️ PHASE 2: AUTHORIZATION

### 2.1 RBAC Checklist
- [ ] Roles defined clearly
- [ ] Permissions granular
- [ ] Role checked on EVERY request
- [ ] Default deny

### 2.2 IDOR Prevention
- [ ] User-controlled IDs validated
- [ ] Query includes ownership check
- [ ] Server-side authorization
- [ ] Log unauthorized attempts

### 2.3 Admin Endpoints
- [ ] Separate auth required
- [ ] MFA enforced
- [ ] Audit logged
- [ ] Rate limited

---

## 🔑 PHASE 3: SECRETS MANAGEMENT

### 3.1 Secret Types

| Type | Examples | Storage |
|------|----------|---------|
| API Keys | Third-party | Secret Manager |
| DB Creds | Connection strings | Secret Manager |
| Encryption Keys | AES, RSA | KMS |
| Certificates | TLS | Certificate Manager |

### 3.2 Storage Checklist
- [ ] Never in code
- [ ] Never in git
- [ ] Use secret manager (Vault, AWS SM)
- [ ] Encrypted at rest
- [ ] Access audited

### 3.3 Rotation
- [ ] Rotation schedule defined
- [ ] Automated rotation where possible
- [ ] Zero-downtime rotation
- [ ] Revocation works

### 3.4 Detection
- [ ] Pre-commit hooks (gitleaks)
- [ ] CI scanning
- [ ] Immediate revocation if exposed

---

## 🧪 PHASE 4: VULNERABILITY TESTING

### 4.1 OWASP Top 10 Checks

| Vulnerability | Test | Mitigation |
|--------------|------|------------|
| Injection | SQLi, XSS payloads | Parameterized, encode |
| Broken Auth | Session fixation | Regenerate, timeout |
| Sensitive Data | Exposure | Encrypt, minimize |
| XXE | XML parsing | Disable entities |
| Broken Access | IDOR, privilege | Server-side checks |
| Misconfig | Headers, defaults | Hardening |
| XSS | Script injection | CSP, encode |
| Deserialization | Gadget chains | Validate |
| Components | CVEs | Update, scan |
| Logging | Insufficient | Centralize, alert |

### 4.2 Testing Tools

| Category | Tools |
|----------|-------|
| Web scan | OWASP ZAP, Burp |
| Dependency | npm audit, Snyk |
| Static | Semgrep, SonarQube |
| Secrets | Gitleaks, TruffleHog |
| Container | Trivy, Grype |

### 4.3 Penetration Testing
- [ ] Scope defined
- [ ] Rules of engagement
- [ ] Testing complete
- [ ] Findings prioritized
- [ ] Remediation tracked

---

## 📋 PHASE 5: COMPLIANCE

### 5.1 Framework Selection

| Framework | Focus | Applicability |
|-----------|-------|---------------|
| SOC 2 | Security controls | SaaS |
| GDPR | Data privacy | EU users |
| HIPAA | Health data | Healthcare |
| PCI DSS | Payment data | Payments |
| ISO 27001 | InfoSec | Enterprise |

### 5.2 Common Controls
- [ ] Access control policies
- [ ] Encryption requirements
- [ ] Logging requirements
- [ ] Incident response plan
- [ ] Backup procedures
- [ ] Vendor management

### 5.3 PII Handling
- [ ] Data inventory
- [ ] Lawful basis
- [ ] Consent management
- [ ] Right to erasure
- [ ] Retention policies
- [ ] Breach notification

---

## 🚨 PHASE 6: INCIDENT RESPONSE

### 6.1 Preparation
- [ ] IR plan documented
- [ ] Team roles defined
- [ ] Communication plan
- [ ] Runbooks for common incidents

### 6.2 Detection
- [ ] Logging configured
- [ ] Alerting rules
- [ ] Anomaly detection
- [ ] Regular review

### 6.3 Response
- [ ] Contain threat
- [ ] Preserve evidence
- [ ] Eradicate cause
- [ ] Recover services
- [ ] Post-mortem

---

## 📊 PHASE 7: MONITORING

### 7.1 Logging Checklist
- [ ] Auth events (login, logout, failure)
- [ ] Authorization failures
- [ ] Admin actions
- [ ] Data access
- [ ] Security events
- [ ] Never log secrets/PII

### 7.2 Alerting

| Event | Severity | Action |
|-------|----------|--------|
| Multiple login failures | MEDIUM | Investigate |
| Auth bypass attempt | CRITICAL | Page |
| Admin login | LOW | Log |
| Data export | MEDIUM | Review |
| Security scan detected | HIGH | Investigate |

---

## 📊 SEVERITY LEVELS

**CRITICAL (P0):** Auth bypass, RCE, SQL injection, data breach
**HIGH (P1):** IDOR, stored XSS, privilege escalation
**MEDIUM (P2):** Reflected XSS, CSRF, missing headers
**LOW (P3):** Info disclosure, verbose errors

---

## 🔄 ITERATION

1. "Review auth" → Auth flow analysis
2. "Review access" → IDOR testing
3. "Review secrets" → Secret scanning
4. "Review compliance" → Gap analysis
