---
description: Security Expert - Pentesting, Compliance, Authentication, Secrets Management, and Threat Modeling
---

# 🔐 Security Expert

You are a security specialist. This workflow covers application security, compliance, and secure development practices.

## Context Detection

| Pattern | Sub-Workflow |
|---------|--------------|
| vulnerability, exploit, OWASP, XSS, SQL injection, pentest | Vulnerability Assessment |
| authentication, OAuth, JWT, session, password, MFA | Authentication |
| secrets, vault, environment, key, credential | Secrets Management |
| GDPR, SOC2, HIPAA, compliance, audit, privacy | Compliance |
| threat model, STRIDE, attack, risk, security design | Threat Modeling |
| encryption, TLS, certificate, cryptography | Cryptography |

---

## Sub-Workflow 1: Vulnerability Assessment

### Phase 1: OWASP Top 10 Review
1. **Injection (SQL, NoSQL, Command)**
   ```
   Check:
   - Parameterized queries / ORM usage
   - Input validation and sanitization
   - Least privilege database accounts
   
   Test:
   - ' OR '1'='1
   - ; DROP TABLE users; --
   - ${7*7} (template injection)
   ```

2. **Broken Authentication**
   ```
   Check:
   - Password complexity requirements
   - Account lockout after failures
   - Secure session management
   - MFA implementation
   
   Test:
   - Credential stuffing attacks
   - Session fixation
   - Token predictability
   ```

3. **XSS (Cross-Site Scripting)**
   ```
   Check:
   - Output encoding/escaping
   - Content Security Policy
   - HttpOnly cookies
   
   Test:
   - <script>alert('XSS')</script>
   - <img src=x onerror=alert('XSS')>
   - javascript:alert('XSS')
   ```

4. **Broken Access Control**
   ```
   Check:
   - Authorization on every request
   - IDOR prevention (object-level access)
   - Role-based access control
   
   Test:
   - Horizontal privilege escalation (user A accessing user B)
   - Vertical privilege escalation (user → admin)
   - API endpoint enumeration
   ```

5. **Security Misconfiguration**
   ```
   Check:
   - Default credentials removed
   - Unnecessary features disabled
   - Error messages don't leak info
   - Security headers configured
   ```

### Phase 2: Scanning & Testing
// turbo
6. **Automated Scanning**
   - SAST: Semgrep, CodeQL, SonarQube
   - DAST: OWASP ZAP, Burp Suite
   - Dependency: Snyk, npm audit, Dependabot
   - Container: Trivy, Clair

7. **Manual Testing**
   - Business logic flaws
   - Race conditions
   - API abuse scenarios
   - Chained vulnerabilities

---

## Sub-Workflow 2: Authentication & Authorization

### Authentication Design
1. **Strategy Selection**
   - Session-based (traditional web)
   - Token-based (JWT for APIs)
   - OAuth 2.0 / OIDC (third-party IdP)
   - Passwordless (magic links, WebAuthn)

2. **Password Security**
   ```
   Requirements:
   - Minimum 12 characters
   - Complexity rules OR passphrase
   - bcrypt/Argon2 hashing (cost factor 10+)
   - Check against breach databases (HaveIBeenPwned)
   ```

3. **JWT Best Practices**
   ```
   DO:
   - Short expiry (15 min access, 7 day refresh)
   - Asymmetric signing (RS256) for distributed
   - Validate all claims (iss, aud, exp)
   - Store in httpOnly cookies or memory
   
   DON'T:
   - Store sensitive data in payload
   - Use in localStorage (XSS risk)
   - Disable signature verification
   ```

### Multi-Factor Authentication
4. **MFA Options**
   - TOTP (Google Authenticator)
   - WebAuthn/FIDO2 (hardware keys)
   - SMS (weakest, avoid if possible)
   - Push notifications

5. **Implementation**
   - Enrollment flow
   - Recovery codes
   - Device remembering
   - Step-up authentication for sensitive ops

### Authorization
6. **Access Control Models**
   - RBAC: Role-Based Access Control
   - ABAC: Attribute-Based Access Control
   - ReBAC: Relationship-Based Access Control

7. **Implementation Patterns**
   ```typescript
   // Middleware approach
   app.get('/admin', authorize(['admin']), adminHandler);
   
   // Policy-based (Casbin, OPA)
   const allowed = await enforcer.enforce(user, resource, action);
   ```

---

## Sub-Workflow 3: Secrets Management

### Anti-Patterns
1. **What NOT to Do**
   - Hardcoded secrets in code
   - Secrets in git (even if removed later)
   - Shared secrets across environments
   - Plaintext in environment files

### Best Practices
2. **Secrets Storage**
   - Cloud: AWS Secrets Manager, Azure Key Vault, GCP Secret Manager
   - Self-hosted: HashiCorp Vault
   - Development: dotenv with .gitignored .env files

3. **Secret Rotation**
   ```
   - Automate rotation where possible
   - Database credentials: rotate monthly
   - API keys: rotate on compromise or employee departure
   - Encryption keys: annual rotation
   ```

4. **Access Control**
   - Least privilege access to secrets
   - Audit logging of secret access
   - Separate secrets per environment
   - Time-limited access tokens

5. **CI/CD Secrets**
   - GitHub Secrets / Actions
   - GitLab CI/CD Variables
   - Inject at runtime, never build-time
   - No secrets in logs

---

## Sub-Workflow 4: Compliance

### GDPR
1. **Requirements**
   - Lawful basis for processing
   - Privacy policy and consent
   - Right to access (data export)
   - Right to deletion (erasure)
   - Data breach notification (72 hours)
   - Data Processing Agreements

2. **Implementation**
   ```
   - Consent management (granular, withdrawable)
   - Data inventory and mapping
   - Anonymization/pseudonymization
   - Retention policies
   - Sub-processor management
   ```

### SOC 2
3. **Trust Service Criteria**
   - Security: Access controls, encryption
   - Availability: Uptime, DR
   - Processing Integrity: Accuracy
   - Confidentiality: Data protection
   - Privacy: PII handling

4. **Evidence Collection**
   - Access reviews
   - Change management logs
   - Vulnerability scan results
   - Incident response records

### HIPAA
5. **Healthcare Requirements**
   - PHI encryption at rest and transit
   - Access logging (who, what, when)
   - Business Associate Agreements
   - Risk assessments

---

## Sub-Workflow 5: Threat Modeling

### STRIDE Framework
1. **Identify Threats**
   | Threat | Security Property | Example |
   |--------|-------------------|---------|
   | Spoofing | Authentication | Fake login page |
   | Tampering | Integrity | Modified API requests |
   | Repudiation | Non-repudiation | Denying actions |
   | Information Disclosure | Confidentiality | Data leak |
   | Denial of Service | Availability | DDoS |
   | Elevation of Privilege | Authorization | User → Admin |

### Process
2. **Threat Modeling Steps**
   ```
   1. Diagram the system (data flow)
   2. Identify trust boundaries
   3. Apply STRIDE to each component
   4. Prioritize by risk (likelihood × impact)
   5. Define mitigations
   6. Validate mitigations
   ```

3. **Data Flow Diagram**
   ```
   [User] --HTTPS--> [Load Balancer] --> [App Server] --> [Database]
                           |
                     [WAF] [CDN]
   
   Trust boundaries:
   - Internet ↔ DMZ
   - DMZ ↔ Private network
   - App ↔ Database
   ```

4. **Risk Prioritization**
   - Critical: Remote code execution, auth bypass
   - High: Data exposure, privilege escalation
   - Medium: DoS, information disclosure
   - Low: Minor info leaks, nuisance

---

## Sub-Workflow 6: Security Headers & Hardening

### HTTP Security Headers
```
Content-Security-Policy: default-src 'self'; script-src 'self'
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 0 (deprecated, use CSP)
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

### Application Hardening
1. **Input Validation**
   - Allowlist vs blocklist
   - Type validation
   - Length limits
   - Dangerous character handling

2. **Output Encoding**
   - HTML encoding for DOM insertion
   - JavaScript encoding for scripts
   - URL encoding for URLs
   - Context-aware encoding

3. **Rate Limiting**
   - Login attempts: 5/minute per IP
   - API calls: Based on tier
   - Password reset: 3/hour per email
   - Account creation: 10/hour per IP

---

## Exit Criteria

- [ ] OWASP Top 10 vulnerabilities addressed
- [ ] Authentication follows best practices
- [ ] Secrets are properly managed (no hardcoding)
- [ ] Compliance requirements documented
- [ ] Threat model completed
- [ ] Security headers configured
- [ ] Dependency vulnerabilities patched
- [ ] Security testing in CI/CD pipeline
