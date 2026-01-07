---
description: Reliability Expert - SRE, Observability, Performance, Load Testing, and Chaos Engineering
---

# 🛡️ EXHAUSTIVE RELIABILITY WORKFLOW

**Expected Duration:** 4-12 hours per system
**Output:** Highly available, monitored, resilient systems

---

## 🎯 ABSOLUTE RULES FOR RELIABILITY

1. **ALWAYS define SLOs** - can't improve what you don't measure
2. **ALWAYS have redundancy** - single points of failure = downtime
3. **ALWAYS have monitoring** - know before users tell you
4. **ALWAYS have runbooks** - document before 3am
5. **ALWAYS test failover** - untested backup = no backup
6. **ALWAYS have circuit breakers** - failures cascade
7. **ALWAYS have graceful degradation** - better slow than down
8. **NEVER ignore alerts** - alert fatigue = missed incidents

---

## 👥 EXPERT COUNCIL (12 ROLES)

1. **SRE Lead** - Reliability strategy
2. **Platform Engineer** - Infrastructure
3. **Observability Expert** - Metrics, logs, traces
4. **Performance Engineer** - Latency, throughput
5. **Incident Commander** - Response coordination
6. **Chaos Engineer** - Failure testing
7. **Capacity Planner** - Scaling, forecasting
8. **Database Reliability** - Data systems
9. **Network Engineer** - Connectivity
10. **Security Engineer** - Security reliability
11. **Application Developer** - App resilience
12. **On-call Engineer** - Operational view

---

## 📋 PHASE 0: SLI/SLO DEFINITION

### 0.1 Service Level Indicators (SLIs)

| Category | SLI | Measurement |
|----------|-----|-------------|
| Availability | Success rate | Successful requests / Total |
| Latency | Response time | p50, p95, p99 |
| Throughput | Request rate | Requests/second |
| Error rate | Failure rate | Errors / Total |
| Saturation | Resource usage | CPU, memory % |

### 0.2 Service Level Objectives (SLOs)

| SLI | SLO | Error Budget |
|-----|-----|--------------|
| Availability | 99.9% | 43.8 min/month |
| p99 Latency | <500ms | - |
| Error rate | <0.1% | - |

### 0.3 SLO Checklist
- [ ] SLIs defined
- [ ] SLOs set realistically
- [ ] Error budget calculated
- [ ] Dashboards created
- [ ] Alerting configured

---

## 📊 PHASE 1: OBSERVABILITY

### 1.1 Metrics (RED/USE)

**RED (Request-driven):**
- [ ] Rate - requests/second
- [ ] Errors - error rate
- [ ] Duration - latency histogram

**USE (Resource-driven):**
- [ ] Utilization - % time busy
- [ ] Saturation - queue length
- [ ] Errors - error count

### 1.2 Logging
- [ ] Structured JSON format
- [ ] Request ID correlation
- [ ] User ID (masked if sensitive)
- [ ] Timestamps UTC
- [ ] Log levels (ERROR, WARN, INFO)
- [ ] Centralized aggregation

### 1.3 Tracing
- [ ] Trace ID propagation
- [ ] Span per operation
- [ ] Service map
- [ ] Sampling configured
- [ ] Critical paths 100%

---

## 🚨 PHASE 2: ALERTING

### 2.1 Alert Rules

| Condition | Severity | Action |
|-----------|----------|--------|
| Service down | P0/CRITICAL | Page |
| Error rate >5% 5min | P1/HIGH | Page |
| Error rate >1% 15min | P2/MEDIUM | Ticket |
| Latency p99 >2x | P2/MEDIUM | Ticket |
| Disk >85% | P2/MEDIUM | Ticket |
| SLO burn rate high | P1/HIGH | Page |

### 2.2 Alert Quality
- [ ] Actionable
- [ ] Symptom-based, not cause
- [ ] Clear severity
- [ ] Runbook linked
- [ ] No alert fatigue
- [ ] Regular review

---

## 🔧 PHASE 3: INCIDENT RESPONSE

### 3.1 Incident Roles
- [ ] Incident Commander
- [ ] Technical Lead
- [ ] Communications Lead
- [ ] Scribe

### 3.2 Response Process
1. Detect (monitoring/alert)
2. Triage (severity, impact)
3. Communicate (stakeholders)
4. Mitigate (restore service)
5. Resolve (fix root cause)
6. Review (post-mortem)

### 3.3 Runbooks
- [ ] Symptoms described
- [ ] Diagnostic steps
- [ ] Mitigation steps
- [ ] Escalation path
- [ ] Communication templates

---

## 🔄 PHASE 4: RESILIENCE PATTERNS

### 4.1 Circuit Breaker
- [ ] Failure threshold
- [ ] Recovery timeout
- [ ] Half-open testing
- [ ] Fallback behavior

### 4.2 Retry
- [ ] Max attempts (3-5)
- [ ] Exponential backoff
- [ ] Jitter
- [ ] Only on transient errors

### 4.3 Timeout
- [ ] Connect timeout
- [ ] Read timeout
- [ ] Total timeout
- [ ] Downstream < upstream

### 4.4 Rate Limiting
- [ ] Per-user limits
- [ ] Global limits
- [ ] Graceful degradation

### 4.5 Bulkhead
- [ ] Separate pools
- [ ] Resource isolation
- [ ] Failure containment

---

## 💥 PHASE 5: CHAOS ENGINEERING

### 5.1 Steady State
- [ ] Define normal metrics
- [ ] SLOs as baseline
- [ ] User behavior baseline

### 5.2 Experiments
| Type | Test |
|------|------|
| Instance | Kill random instance |
| Network | Latency injection |
| Dependency | Service failure |
| Resource | CPU/memory stress |

### 5.3 Process
1. Hypothesize (what should happen)
2. Define scope (blast radius)
3. Run experiment
4. Analyze results
5. Fix weaknesses
6. Improve

---

## ⚡ PHASE 6: PERFORMANCE

### 6.1 Load Testing
- [ ] Baseline performance
- [ ] Load test (expected)
- [ ] Stress test (2-3x)
- [ ] Spike test (sudden)
- [ ] Soak test (sustained)

### 6.2 Bottleneck Analysis
- [ ] CPU profiling
- [ ] Memory analysis
- [ ] Database queries
- [ ] Network I/O
- [ ] External deps

### 6.3 Capacity Planning
- [ ] Current usage
- [ ] Growth forecast
- [ ] Headroom (30%+)
- [ ] Scaling triggers

---

## 📊 PHASE 7: DISASTER RECOVERY

### 7.1 Backup
- [ ] Automated backups
- [ ] Retention policy
- [ ] Cross-region copy
- [ ] Encryption
- [ ] Regular test restores

### 7.2 Recovery Objectives
| Tier | RTO | RPO |
|------|-----|-----|
| Critical | <1h | <15m |
| Important | <4h | <1h |
| Standard | <24h | <4h |

### 7.3 DR Testing
- [ ] Runbooks documented
- [ ] Quarterly drills
- [ ] Failover tested
- [ ] Failback tested
- [ ] Findings addressed

---

## 📊 SEVERITY LEVELS

**CRITICAL:** Service down, data loss, security breach
**HIGH:** Degraded performance, partial outage
**MEDIUM:** Non-critical issues, single component
**LOW:** Cosmetic issues, no user impact
