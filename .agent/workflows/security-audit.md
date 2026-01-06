---
description: Thinking AppSec Agent. Recursive investigation loop, not a linear scanner.
---

# 🔐 SECURITY AUDIT WORKFLOW

This workflow performs **deep security analysis** using a thinking, recursive investigation approach rather than simple checklist scanning. The goal is to find vulnerabilities that automated tools miss.

**Expected Duration:** 4-12 hours depending on scope
**Output:** Security audit report with vulnerabilities, evidence, and remediation

---

## 🎯 ABSOLUTE RULES FOR SECURITY AUDITING

1. **Think like an attacker** - What would I exploit?
2. **Follow the data** - Track inputs from source to sink
3. **Trust nothing** - Every input is malicious
4. **Chain attacks** - Low-severity bugs can chain to critical
5. **Verify, don't assume** - Test every finding
6. **Evidence required** - No finding without proof
7. **Context matters** - Business impact determines severity
8. **Recursive investigation** - Each finding leads to more questions

---

## 👥 SECURITY COUNCIL (12 ROLES)

### Offensive Security
1. **Penetration Tester** - Attack simulation
2. **Red Team Operator** - Advanced persistent threats
3. **Bug Bounty Hunter** - Creative exploitation

### Application Security
4. **AppSec Engineer** - Code review, SAST
5. **API Security Expert** - GraphQL, REST vulnerabilities
6. **Frontend Security** - XSS, DOM, client-side

### Infrastructure
7. **Cloud Security** - AWS/GCP/Azure misconfigs
8. **Network Security** - Firewall, egress, segmentation
9. **Container Security** - Docker, Kubernetes

### Compliance & Risk
10. **Compliance Analyst** - GDPR, PCI-DSS, HIPAA
11. **Risk Assessor** - Business impact
12. **Incident Responder** - Detection, response

---

## 🔄 RECURSIVE INVESTIGATION LOOP

```
┌─────────────────────────────────────────────────┐
│                                                 │
│   ┌─────────┐     ┌─────────┐     ┌─────────┐  │
│   │ DISCOVER├────►│ ANALYZE ├────►│ EXPLOIT │  │
│   └────┬────┘     └────┬────┘     └────┬────┘  │
│        │               │               │        │
│        │               │               │        │
│        │         ┌─────▼─────┐         │        │
│        │         │  DOCUMENT │         │        │
│        │         └─────┬─────┘         │        │
│        │               │               │        │
│        └───────────────┴───────────────┘        │
│                        │                        │
│                        ▼                        │
│              ┌─────────────────┐                │
│              │ New Questions?  │─── Yes ───┐    │
│              └────────┬────────┘           │    │
│                       │ No                 │    │
│                       ▼                    │    │
│              ┌─────────────────┐           │    │
│              │     REPORT      │◄──────────┘    │
│              └─────────────────┘                │
│                                                 │
└─────────────────────────────────────────────────┘
```

---

## 📋 PHASE 1: RECONNAISSANCE

### 1.1 Attack Surface Mapping
```markdown
## Attack Surface

### Entry Points
| Entry Point | Protocol | Auth | Risk Level |
|-------------|----------|------|------------|
| /api/public/* | HTTPS | None | High |
| /api/auth/* | HTTPS | None | Critical |
| /api/user/* | HTTPS | JWT | Medium |
| /api/admin/* | HTTPS | JWT+Role | High |
| /webhooks/* | HTTPS | Signature | Medium |

### Technology Stack
- Frontend: [Framework, version]
- Backend: [Framework, version]
- Database: [Type, version]
- Auth: [Provider, method]
- Cloud: [Provider]

### Third-Party Services
| Service | Data Shared | Integration |
|---------|-------------|-------------|
| Payment gateway | PCI data | API |
| Email service | User emails | API |
| Analytics | User behavior | SDK |
```

### 1.2 Sensitive Data Inventory
```markdown
## Sensitive Data

### Data Classification
| Data Type | Sensitivity | Storage | Protection |
|-----------|-------------|---------|------------|
| Passwords | Critical | Database | bcrypt |
| Credit cards | Critical | Not stored | Tokenized |
| PII (email, name) | High | Database | Encrypted? |
| Session tokens | High | Cookie | HttpOnly? |
| API keys | Critical | Env vars | Vault? |

### Questions to Investigate
- [ ] Where is sensitive data logged?
- [ ] How is sensitive data transmitted?
- [ ] Who has access to production data?
- [ ] How long is sensitive data retained?
```

---

## 📋 PHASE 2: AUTHENTICATION ANALYSIS

### 2.1 Auth Flow Investigation
```markdown
## Authentication Deep Dive

### Login Flow
```mermaid
sequenceDiagram
    User->>Frontend: Enter credentials
    Frontend->>API: POST /auth/login
    API->>Database: Validate credentials
    Database-->>API: User record
    API-->>Frontend: JWT token
    Frontend->>Browser: Store token (where?)
```

### Questions
- [ ] How are credentials transmitted?
- [ ] How is the password verified?
- [ ] What's in the JWT payload? (decode and check)
- [ ] Where is the token stored? (localStorage = bad)
- [ ] What's the token lifetime?
- [ ] Is there refresh token rotation?
```

### 2.2 Auth Bypass Attempts
```markdown
## Auth Bypass Testing

### Test Cases
| Test | Payload | Result |
|------|---------|--------|
| Empty credentials | {} | [Result] |
| SQL injection | ' OR 1=1-- | [Result] |
| Type confusion | {"email": []} | [Result] |
| Case manipulation | ADMIN@test.com | [Result] |
| Missing auth header | No header | [Result] |
| Malformed JWT | aaa.bbb.ccc | [Result] |
| Expired JWT | Old token | [Result] |
| None algorithm | {"alg":"none"} | [Result] |
```

---

## 📋 PHASE 3: AUTHORIZATION ANALYSIS

### 3.1 IDOR Investigation
```markdown
## IDOR Testing

### Endpoints to Test
| Endpoint | Parameter | Test |
|----------|-----------|------|
| GET /api/users/:id | id | Change to other user |
| GET /api/orders/:id | id | Change to other order |
| DELETE /api/files/:id | id | Delete other's file |

### Test Script
```bash
# Get own resource
curl -H "Authorization: Bearer $TOKEN" /api/orders/123

# Try to get another user's resource
curl -H "Authorization: Bearer $TOKEN" /api/orders/456
```

### Findings
| Endpoint | Vulnerable | Evidence |
|----------|------------|----------|
| /api/orders/:id | ❌ Yes | Returned other user's data |
```

### 3.2 Privilege Escalation
```markdown
## Privilege Escalation Testing

### Role Matrix
| Action | Customer | Artist | Admin |
|--------|----------|--------|-------|
| View own profile | ✅ | ✅ | ✅ |
| Edit own profile | ✅ | ✅ | ✅ |
| View all users | ❌ | ❌ | ✅ |
| Approve artists | ❌ | ❌ | ✅ |

### Tests
| Test | Method | Result |
|------|--------|--------|
| Customer calls admin API | GET /api/admin/users | [Result] |
| Modify role in JWT | {"role":"ADMIN"} | [Result] |
| Parameter tampering | ?role=ADMIN | [Result] |
```

---

## 📋 PHASE 4: INJECTION ANALYSIS

### 4.1 SQL Injection
```markdown
## SQL Injection Testing

### Detection Payloads
| Payload | Purpose |
|---------|---------|
| ' | Syntax error trigger |
| ' OR '1'='1 | Boolean-based |
| ' AND SLEEP(5)-- | Time-based |
| ' UNION SELECT 1,2,3-- | Union-based |

### Test Locations
| Input | Payload | Result |
|-------|---------|--------|
| Login email | ' OR 1=1-- | [Result] |
| Search query | '; DROP TABLE-- | [Result] |
| Sort parameter | id DESC; -- | [Result] |
```

### 4.2 XSS Analysis
```markdown
## XSS Testing

### Payloads
| Type | Payload |
|------|---------|
| Basic | <script>alert(1)</script> |
| Event | <img src=x onerror=alert(1)> |
| SVG | <svg onload=alert(1)> |
| Encoded | %3Cscript%3Ealert(1)%3C/script%3E |

### Sinks to Test
| Location | Reflected | Stored |
|----------|-----------|--------|
| Search results | [Test] | N/A |
| User profile name | [Test] | [Test] |
| Review comments | [Test] | [Test] |
| Error messages | [Test] | N/A |
```

---

## 📋 PHASE 5: BUSINESS LOGIC ANALYSIS

### 5.1 Logic Flaw Investigation
```markdown
## Business Logic Flaws

### Payment Flow
| Step | Expected | Attack |
|------|----------|--------|
| 1. Add to cart | Price from DB | Can we send custom price? |
| 2. Checkout | Calculate total | Can we modify total? |
| 3. Payment | Amount verified | Is it verified server-side? |
| 4. Confirmation | Once per order | Can we replay? |

### Race Conditions
| Scenario | Test | Result |
|----------|------|--------|
| Double booking | Concurrent requests | [Result] |
| Promo code reuse | Multiple redemptions | [Result] |
| Wallet balance | Concurrent withdraws | [Result] |
```

### 5.2 Abuse Scenarios
```markdown
## Abuse Scenarios

### Referral Abuse
- Can users refer themselves?
- Can users create fake referrals?
- Is there a limit on referrals?

### Promo Code Abuse
- Can codes be brute-forced?
- Do expired codes work?
- Can same code be used multiple times?

### Rate Limiting
| Endpoint | Limit | Bypass Attempted |
|----------|-------|------------------|
| /login | ? | IP rotation |
| /register | ? | Different emails |
| /api/search | ? | Distributed |
```

---

## 📋 PHASE 6: INFRASTRUCTURE ANALYSIS

### 6.1 Configuration Review
```markdown
## Security Configuration

### Headers Check
| Header | Expected | Actual | Status |
|--------|----------|--------|--------|
| Strict-Transport-Security | max-age=31536000 | [Value] | |
| X-Content-Type-Options | nosniff | [Value] | |
| X-Frame-Options | DENY | [Value] | |
| Content-Security-Policy | [Policy] | [Value] | |
| X-XSS-Protection | 1; mode=block | [Value] | |

### Cookie Security
| Cookie | HttpOnly | Secure | SameSite |
|--------|----------|--------|----------|
| session | [Check] | [Check] | [Check] |
| token | [Check] | [Check] | [Check] |
```

### 6.2 Secrets Exposure
```markdown
## Secrets Analysis

### Locations Checked
- [ ] Source code (grep for API_KEY, SECRET, PASSWORD)
- [ ] .env files in git history
- [ ] Client-side bundles (search in Network tab)
- [ ] Error messages
- [ ] Comments in code

### Findings
| Secret Type | Location | Exposed |
|-------------|----------|---------|
| API keys | [Location] | [Yes/No] |
| Credentials | [Location] | [Yes/No] |
```

---

## 📋 PHASE 7: VULNERABILITY DOCUMENTATION

### 7.1 Vulnerability Report Template
```markdown
## Vulnerability: [VULN-ID]

### Summary
**Title**: [Short descriptive title]
**Severity**: [Critical/High/Medium/Low]
**CVSS Score**: [0.0-10.0]
**CWE**: [CWE-XXX]

### Description
[Detailed description of the vulnerability]

### Affected Components
- [Component 1]
- [Component 2]

### Proof of Concept
```bash
# Steps to reproduce
curl -X POST https://target.com/api/vulnerable \
  -H "Content-Type: application/json" \
  -d '{"payload": "malicious"}'
```

### Impact
[What an attacker could achieve]

### Evidence
- Screenshot: [link]
- Request/Response: [attached]

### Remediation
[Specific fix recommendations]

### References
- [OWASP Link]
- [CVE if applicable]
```

### 7.2 Severity Rating
```markdown
## CVSS Scoring Guide

### Attack Vector
- Network (0.85) - Exploitable remotely
- Adjacent (0.62) - Same network required
- Local (0.55) - Local access required
- Physical (0.20) - Physical access required

### Impact Factors
- Confidentiality: [None/Low/High]
- Integrity: [None/Low/High]
- Availability: [None/Low/High]

### Business Context
| Factor | Consideration |
|--------|---------------|
| Data sensitivity | What data is exposed? |
| User impact | How many users affected? |
| Regulatory | GDPR, PCI implications? |
| Reputation | PR impact? |
```

---

## ✅ SECURITY AUDIT CHECKLIST

```markdown
## Security Audit Checklist

### Reconnaissance
- [ ] Attack surface mapped
- [ ] Technologies identified
- [ ] Sensitive data inventoried

### Authentication
- [ ] Auth flow analyzed
- [ ] Bypass attempts tested
- [ ] Password policy verified

### Authorization
- [ ] IDOR tested
- [ ] Privilege escalation tested
- [ ] Role enforcement verified

### Injection
- [ ] SQL injection tested
- [ ] XSS tested
- [ ] Command injection tested
- [ ] Path traversal tested

### Business Logic
- [ ] Payment flow analyzed
- [ ] Race conditions tested
- [ ] Abuse scenarios tested

### Infrastructure
- [ ] Headers checked
- [ ] Secrets scanned
- [ ] Configuration reviewed

### Reporting
- [ ] Vulnerabilities documented
- [ ] Severity rated
- [ ] Remediation provided
```

---

## 📚 OUTPUT ARTIFACTS

1. **SECURITY_AUDIT.md** - Full audit report
2. **VULNERABILITIES.md** - Detailed findings
3. **REMEDIATION_PLAN.md** - Fix recommendations
4. **EVIDENCE/** - Screenshots, logs, PoCs
