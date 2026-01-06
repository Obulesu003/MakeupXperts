# Security Audit Documents

This folder contains security reviews from `[MODE: SECURITY]`.

## 5-Phase Framework

1. **Architectural Security** - Trust boundaries, STRIDE
2. **Code Security** - OWASP Top 10
3. **Dependency Security** - CVEs, supply chain
4. **Infrastructure Security** - Headers, TLS, config
5. **Compliance** - ASVS, NIST, regulatory

## Verdict Values

- `APPROVED` - No blocking issues
- `APPROVED_WITH_CONTROLS` - Issues mitigated
- `BLOCKED_PENDING_REMEDIATION` - Must fix first
- `REJECTED` - Fundamental flaw

## Severity Levels

| Severity | CVSS | Action |
|----------|------|--------|
| CRITICAL | 9.0+ | Block release |
| HIGH | 7.0+ | Fix before release |
| MEDIUM | 4.0+ | Fix in next sprint |
| LOW | <4.0 | Track and fix later |

## Naming Convention

`NNN-feature-name-security-audit.md`
