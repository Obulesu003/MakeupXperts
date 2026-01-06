---
description: Research and analysis mode. Converts unknowns to knowns through investigation.
---

# 🔬 ANALYST WORKFLOW

This workflow performs **deep investigation and analysis** to convert unknowns into knowns. The goal is to gather evidence, understand systems, evaluate options, and provide data-driven recommendations before decisions are made.

**Expected Duration:** 2-8 hours depending on scope
**Output:** Comprehensive analysis report with findings, evidence, and recommendations

---

## 🎯 ABSOLUTE RULES FOR ANALYSIS

1. **Evidence over opinion** - Every claim must have supporting data
2. **Primary sources first** - Go to the source, not summaries
3. **Question everything** - Especially "obvious" assumptions
4. **Quantify when possible** - Numbers beat adjectives
5. **Document uncertainty** - Confidence levels matter
6. **Multiple perspectives** - One viewpoint is never enough
7. **Reproducible research** - Others should reach same conclusions
8. **Time-bound investigation** - Analysis paralysis is a failure mode

---

## 👥 ANALYST COUNCIL (16 ROLES)

Simulate analysis from ALL of these perspectives:

### Technical Analysis
1. **Systems Analyst** - How systems work, dependencies, flows
2. **Code Archaeologist** - Understanding legacy code, history, patterns
3. **Data Analyst** - Patterns in data, anomalies, trends
4. **Performance Analyst** - Bottlenecks, optimization opportunities

### Security & Risk
5. **Threat Analyst** - Attack vectors, vulnerabilities, risks
6. **Forensic Analyst** - Root cause investigation, incident analysis
7. **Risk Analyst** - Probability × impact, risk matrices
8. **Compliance Analyst** - Regulatory requirements, gaps

### Business & Market
9. **Business Analyst** - Requirements, process flows, stakeholders
10. **Market Analyst** - Competitive landscape, trends, opportunities
11. **Financial Analyst** - Cost-benefit, ROI, TCO
12. **User Researcher** - User needs, behaviors, pain points

### Strategic Analysis
13. **Technology Scout** - Emerging tech, build vs buy evaluation
14. **Dependency Analyst** - Third-party risks, vendor assessment
15. **Impact Analyst** - Blast radius, downstream effects
16. **Root Cause Analyst** - 5 Whys, fishbone diagrams

---

## 📋 PHASE 0: INVESTIGATION SCOPING

### 0.1 Define the Question

```markdown
## Analysis Request

### Primary Question
[What are we trying to understand or decide?]

### Sub-Questions
1. [Supporting question 1]
2. [Supporting question 2]
3. [Supporting question 3]

### Out of Scope
- [Explicitly not analyzing]
- [Explicitly not analyzing]

### Decision Needed By
[Date/milestone when analysis must be complete]

### Key Stakeholders
| Stakeholder | Interest | Influence |
|-------------|----------|-----------|
| [Name] | [What they care about] | High/Medium/Low |
```

### 0.2 Success Criteria

```markdown
## Analysis Success Criteria

- [ ] Primary question answered with evidence
- [ ] Confidence level stated
- [ ] Alternatives compared objectively
- [ ] Risks identified and quantified
- [ ] Actionable recommendations provided
- [ ] Analysis reproducible by others
```

### 0.3 Information Sources Inventory

| Source Type | Examples | Trust Level |
|-------------|----------|-------------|
| Primary (direct) | Code, logs, interviews | High |
| Secondary (analysis) | Documentation, reports | Medium |
| Tertiary (summaries) | Blog posts, forums | Low-Medium |
| Vendor claims | Marketing materials | Verify |

---

## 🔍 PHASE 1: CODEBASE ANALYSIS

### 1.1 Structure Analysis

```markdown
## Codebase Structure Analysis

### Project Overview
- **Type**: [Monolith/Microservices/Monorepo]
- **Language(s)**: [Primary language(s)]
- **Framework(s)**: [Key frameworks]
- **Size**: [LOC, file count]
- **Age**: [First commit date]

### Directory Structure
```
project/
├── src/           # [Purpose]
├── lib/           # [Purpose]
├── tests/         # [Purpose]
├── config/        # [Purpose]
└── scripts/       # [Purpose]
```

### Key Entry Points
| Entry Point | Purpose | Location |
|-------------|---------|----------|
| Main app | User-facing | src/app/ |
| API routes | Backend | src/api/ |
| Background jobs | Async processing | src/jobs/ |
```

### 1.2 Dependency Analysis

```markdown
## Dependency Analysis

### Direct Dependencies
| Package | Version | Purpose | Last Updated | CVEs |
|---------|---------|---------|--------------|------|
| react | 18.2.0 | UI | Active | 0 |
| prisma | 5.7.0 | ORM | Active | 0 |

### Dependency Health
- **Outdated**: X packages need updates
- **Deprecated**: X packages are deprecated
- **Vulnerable**: X packages have CVEs
- **Unused**: X packages appear unused

### Dependency Graph
```mermaid
graph TD
    A[App] --> B[Auth]
    A --> C[Database]
    B --> D[JWT Library]
    C --> E[Prisma]
```
```

### 1.3 Code Pattern Analysis

```markdown
## Code Pattern Analysis

### Patterns Found
| Pattern | Occurrences | Locations |
|---------|-------------|-----------|
| Try-catch without logging | 15 | src/api/ |
| Magic numbers | 23 | throughout |
| Any type usage | 47 | src/lib/ |
| TODO comments | 12 | various |

### Anti-Patterns Detected
| Anti-Pattern | Severity | Example Location |
|--------------|----------|------------------|
| God class | High | src/lib/utils.ts |
| Copy-paste code | Medium | src/components/ |
| Deep nesting | Low | src/services/ |

### Code Quality Metrics
| Metric | Value | Benchmark | Status |
|--------|-------|-----------|--------|
| Cyclomatic complexity | 12 avg | < 10 | ⚠️ |
| Test coverage | 45% | > 80% | ❌ |
| Technical debt | 8 days | < 5 days | ⚠️ |
```

---

## 📊 PHASE 2: DATA ANALYSIS

### 2.1 Data Flow Analysis

```markdown
## Data Flow Analysis

### Data Sources
| Source | Type | Volume | Sensitivity |
|--------|------|--------|-------------|
| User input | Real-time | 1K/day | PII |
| API responses | Real-time | 10K/day | Mixed |
| Logs | Batch | 1M/day | Internal |

### Data Flow Diagram
```mermaid
flowchart LR
    A[User] -->|Input| B[API]
    B -->|Write| C[(Database)]
    B -->|Cache| D[(Redis)]
    C -->|Replicate| E[(Read Replica)]
    B -->|Event| F[Queue]
    F -->|Process| G[Worker]
```

### Data Transformations
| From | To | Transformation | Location |
|------|-----|----------------|----------|
| Request | Entity | Validation, mapping | API handler |
| Entity | Response | Filtering, formatting | Serializer |
```

### 2.2 Database Analysis

```markdown
## Database Analysis

### Schema Overview
- **Tables**: [Count]
- **Indexes**: [Count]
- **Foreign Keys**: [Count]
- **Size**: [GB]

### Table Analysis
| Table | Rows | Size | Indexes | Issues |
|-------|------|------|---------|--------|
| users | 50K | 100MB | 3 | None |
| orders | 500K | 2GB | 2 | Missing index |
| logs | 10M | 50GB | 1 | Needs partitioning |

### Query Analysis
| Query Pattern | Frequency | Avg Time | Issues |
|---------------|-----------|----------|--------|
| SELECT by user_id | 1000/min | 5ms | None |
| SELECT all orders | 10/min | 2000ms | Full scan |
| JOIN users-orders | 100/min | 50ms | None |

### Recommendations
1. Add index on orders.created_at
2. Partition logs table by month
3. Add read replica for reporting
```

### 2.3 Log Analysis

```markdown
## Log Analysis

### Log Volume
| Log Type | Daily Volume | Retention | Storage Cost |
|----------|--------------|-----------|--------------|
| Application | 500MB | 30 days | $15/mo |
| Access | 1GB | 7 days | $10/mo |
| Error | 50MB | 90 days | $20/mo |

### Error Patterns
| Error | Frequency | Last Seen | Root Cause |
|-------|-----------|-----------|------------|
| Connection timeout | 50/day | Today | DB overload |
| Auth failure | 200/day | Today | Normal traffic |
| 500 errors | 10/day | Today | Bug in /api/X |

### Anomaly Detection
- Spike in errors at 2:00 AM daily (cron job)
- Gradual increase in latency over past week
- Unusual traffic from IP range X.X.X.X
```

---

## 🔐 PHASE 3: SECURITY ANALYSIS

### 3.1 Attack Surface Analysis

```markdown
## Attack Surface Analysis

### External Entry Points
| Entry Point | Protocol | Auth Required | Rate Limited |
|-------------|----------|---------------|--------------|
| /api/public | HTTPS | No | Yes |
| /api/auth | HTTPS | No | Yes |
| /api/private | HTTPS | Yes | No ⚠️ |
| /webhooks | HTTPS | Signature | No |

### Sensitive Data Inventory
| Data Type | Where Stored | Encrypted | Access Control |
|-----------|--------------|-----------|----------------|
| Passwords | Database | Hashed (bcrypt) | Internal only |
| API keys | Vault | Yes | Service accounts |
| PII | Database | At rest | Role-based |
| Payments | Third-party | N/A | None stored |

### Third-Party Integrations
| Service | Data Shared | Risk Level | Last Reviewed |
|---------|-------------|------------|---------------|
| Stripe | Payment details | Medium | Jan 2024 |
| SendGrid | Email addresses | Low | Never |
| Analytics | User behavior | Low | Never |
```

### 3.2 Vulnerability Analysis

```markdown
## Vulnerability Analysis

### Static Analysis Results
| Severity | Count | Categories |
|----------|-------|------------|
| Critical | 2 | SQL injection, path traversal |
| High | 5 | XSS, IDOR, auth bypass |
| Medium | 12 | Info disclosure, missing headers |
| Low | 25 | Best practices |

### Dependency Vulnerabilities
| Package | CVE | Severity | Fix Available |
|---------|-----|----------|---------------|
| lodash | CVE-2021-XXXX | High | Yes (4.17.21) |
| axios | CVE-2023-XXXX | Medium | Yes (1.6.0) |

### OWASP Top 10 Coverage
| Risk | Status | Evidence |
|------|--------|----------|
| A01 Broken Access Control | ⚠️ At Risk | IDOR in /api/users |
| A02 Cryptographic Failures | ✅ OK | TLS, proper hashing |
| A03 Injection | ❌ Vulnerable | SQL injection found |
| ... | ... | ... |
```

---

## 💰 PHASE 4: COST-BENEFIT ANALYSIS

### 4.1 Cost Analysis

```markdown
## Cost Analysis

### Current State Costs
| Category | Monthly | Annual | Trend |
|----------|---------|--------|-------|
| Infrastructure | $2,500 | $30,000 | +10%/mo |
| Third-party services | $500 | $6,000 | Stable |
| Personnel (DevOps) | $15,000 | $180,000 | Stable |
| **Total** | **$18,000** | **$216,000** | |

### Cost Drivers
| Driver | Impact | Controllable |
|--------|--------|--------------|
| Database size | High | Partially |
| API traffic | Medium | No |
| Log retention | Low | Yes |

### Cost Optimization Opportunities
| Opportunity | Savings | Effort | Risk |
|-------------|---------|--------|------|
| Right-size instances | $500/mo | Low | Low |
| Reserved instances | $300/mo | Low | Medium |
| Reduce log retention | $100/mo | Low | Low |
```

### 4.2 Benefit Analysis

```markdown
## Benefit Analysis

### Quantifiable Benefits
| Benefit | Value | Measurement | Confidence |
|---------|-------|-------------|------------|
| Time saved | 20 hrs/week | Dev surveys | High |
| Reduced incidents | 50% fewer | Incident count | Medium |
| Faster deploys | 10x faster | Deploy time | High |

### Qualitative Benefits
| Benefit | Impact | Stakeholders |
|---------|--------|--------------|
| Developer experience | High | Engineering |
| Customer satisfaction | Medium | Product |
| Competitive advantage | Low | Business |

### Benefit Timeline
| Milestone | Expected Date | Benefits Realized |
|-----------|---------------|-------------------|
| Phase 1 | Q1 | 25% of benefits |
| Phase 2 | Q2 | 60% of benefits |
| Full rollout | Q3 | 100% of benefits |
```

### 4.3 ROI Calculation

```markdown
## ROI Analysis

### Investment Required
| Category | One-time | Recurring |
|----------|----------|-----------|
| Development | $50,000 | - |
| Infrastructure | $5,000 | $1,500/mo |
| Training | $10,000 | - |
| **Total** | **$65,000** | **$18,000/yr** |

### Returns Expected
| Year | Investment | Returns | Net | Cumulative |
|------|------------|---------|-----|------------|
| Y1 | $83,000 | $40,000 | -$43,000 | -$43,000 |
| Y2 | $18,000 | $60,000 | +$42,000 | -$1,000 |
| Y3 | $18,000 | $80,000 | +$62,000 | +$61,000 |

### Payback Period: 25 months
### 3-Year ROI: 94%
```

---

## 🔄 PHASE 5: COMPARATIVE ANALYSIS

### 5.1 Option Comparison Matrix

```markdown
## Option Comparison

### Options Under Consideration
1. **Option A**: [Description]
2. **Option B**: [Description]
3. **Option C**: [Description]
4. **Option D**: Do nothing (baseline)

### Weighted Decision Matrix
| Criterion | Weight | Opt A | Opt B | Opt C | Opt D |
|-----------|--------|-------|-------|-------|-------|
| Cost | 25% | 3 | 4 | 2 | 5 |
| Time to implement | 20% | 4 | 3 | 2 | 5 |
| Long-term benefit | 30% | 5 | 4 | 5 | 1 |
| Risk | 15% | 3 | 4 | 2 | 5 |
| Team expertise | 10% | 4 | 3 | 2 | 5 |
| **Weighted Score** | | **3.95** | **3.70** | **3.05** | **3.55** |

### Sensitivity Analysis
- If cost weight increases to 35%: Option B wins
- If long-term benefit weight increases to 40%: Option A still wins
- Recommendation is robust to ±5% weight changes
```

### 5.2 Technology Comparison

```markdown
## Technology Comparison

### Head-to-Head Analysis
| Criterion | Technology A | Technology B |
|-----------|--------------|--------------|
| License | MIT | Apache 2.0 |
| Community size | 50K stars | 30K stars |
| Last release | 2 weeks ago | 6 months ago |
| CVEs (2 years) | 0 | 3 |
| Learning curve | Low | Medium |
| Performance | 10K req/s | 15K req/s |
| Documentation | Excellent | Good |

### Ecosystem Fit
| Factor | Technology A | Technology B |
|--------|--------------|--------------|
| Existing team skills | High | Low |
| Integration with stack | Native | Adapter needed |
| Vendor lock-in | Low | Medium |
| Migration path | Easy | Complex |
```

### 5.3 Vendor Comparison

```markdown
## Vendor Comparison

### Vendor Scorecard
| Criterion | Vendor A | Vendor B | Vendor C |
|-----------|----------|----------|----------|
| Pricing | $$$ | $$ | $ |
| Features | 95% | 85% | 70% |
| Support | 24/7 | Business hrs | Email only |
| SLA | 99.99% | 99.9% | 99% |
| Security | SOC2, ISO | SOC2 | None |
| References | 5 similar | 2 similar | 0 similar |

### Total Cost of Ownership (3 years)
| Component | Vendor A | Vendor B | Vendor C |
|-----------|----------|----------|----------|
| License | $50K | $30K | $10K |
| Implementation | $20K | $40K | $60K |
| Maintenance | $15K | $20K | $30K |
| **Total** | **$85K** | **$90K** | **$100K** |
```

---

## 🐛 PHASE 6: ROOT CAUSE ANALYSIS

### 6.1 5 Whys Template

```markdown
## 5 Whys Analysis

### Problem Statement
[Clear description of the problem]

### Why #1
[First why]
**Evidence**: [Supporting data]

### Why #2
[Second why]
**Evidence**: [Supporting data]

### Why #3
[Third why]
**Evidence**: [Supporting data]

### Why #4
[Fourth why]
**Evidence**: [Supporting data]

### Why #5 (Root Cause)
[Fifth why - the root cause]
**Evidence**: [Supporting data]

### Root Cause Validation
- [ ] Explains all symptoms
- [ ] Reproducible
- [ ] Actionable to fix
- [ ] Agreed by stakeholders
```

### 6.2 Fishbone Diagram

```markdown
## Ishikawa (Fishbone) Analysis

### Problem: [Statement]

### Contributing Factors

**People**
- [ ] Training gaps
- [ ] Unclear responsibilities
- [ ] Resource constraints

**Process**
- [ ] Missing procedures
- [ ] Inefficient workflow
- [ ] Poor communication

**Technology**
- [ ] System limitations
- [ ] Integration issues
- [ ] Technical debt

**Environment**
- [ ] External dependencies
- [ ] Third-party failures
- [ ] Market conditions

**Measurement**
- [ ] Missing metrics
- [ ] Wrong KPIs
- [ ] Late detection
```

### 6.3 Timeline Analysis

```markdown
## Timeline Analysis

### Event Sequence
| Time | Event | Actor | System | Evidence |
|------|-------|-------|--------|----------|
| T-60m | Deployment started | CI/CD | Production | Deploy log |
| T-30m | Traffic spike | Users | Load balancer | Metrics |
| T-15m | Error rate increase | - | API | APM data |
| T-0 | Outage detected | Monitoring | Alerting | PagerDuty |
| T+5m | Incident declared | On-call | - | Slack |
| T+30m | Root cause identified | SRE | - | Logs |
| T+45m | Rollback initiated | SRE | CI/CD | Deploy log |
| T+60m | Service restored | - | All | Metrics |

### Key Findings
1. No canary deployment (would have caught early)
2. Alert threshold too high (30 min delay)
3. Rollback process manual (15 min lost)
```

---

## 📈 PHASE 7: TREND ANALYSIS

### 7.1 Historical Trend Analysis

```markdown
## Historical Trends

### Key Metrics Over Time
| Metric | 6mo ago | 3mo ago | Now | Trend | Projection |
|--------|---------|---------|-----|-------|------------|
| Error rate | 0.5% | 0.8% | 1.2% | ↑ | 2% in 3mo |
| Latency p99 | 200ms | 300ms | 500ms | ↑ | 800ms in 3mo |
| Database size | 10GB | 15GB | 22GB | ↑ | 35GB in 3mo |
| Active users | 5K | 8K | 12K | ↑ | 18K in 3mo |

### Correlation Analysis
- Error rate correlates with user growth (r=0.85)
- Latency correlates with database size (r=0.92)
- Recommendation: Scale infrastructure before user growth

### Seasonality
- Peak traffic: Sundays 6-9 PM
- Low traffic: Weekday mornings
- Monthly spike: End of month (billing)
```

### 7.2 Forecasting

```markdown
## Capacity Forecast

### Growth Projections
| Resource | Current | 6 Months | 12 Months | Action Needed |
|----------|---------|----------|-----------|---------------|
| Database | 22GB | 45GB | 90GB | Upgrade in 6mo |
| Memory | 60% | 80% | 120% | Scale in 3mo |
| Storage | 100GB | 200GB | 400GB | S3 lifecycle |

### Scenario Analysis
| Scenario | Probability | Impact | Preparation |
|----------|-------------|--------|-------------|
| 2x growth | 60% | Medium | Scale plan ready |
| 5x growth | 20% | High | Architecture review |
| Flat growth | 15% | Low | Cost optimization |
| Decline | 5% | Low | N/A |
```

---

## 📝 PHASE 8: ANALYSIS OUTPUT FORMAT

### 8.1 Confidence Levels

| Level | Description | Evidence Required |
|-------|-------------|-------------------|
| 🟢 **High (>90%)** | Near certainty | Multiple independent sources |
| 🟡 **Medium (60-90%)** | Likely | Consistent evidence |
| 🟠 **Low (30-60%)** | Possible | Limited evidence |
| 🔴 **Very Low (<30%)** | Uncertain | Speculation/inference |

### 8.2 Finding Format

```markdown
### Finding: [Title]

**Confidence**: [High/Medium/Low]

**Summary**: [One-sentence conclusion]

**Evidence**:
- [Evidence 1]
- [Evidence 2]
- [Evidence 3]

**Implications**:
- [What this means for the project]

**Recommendations**:
- [Actionable next step]
```

### 8.3 Analysis Report Template

```markdown
# Analysis Report: [Topic]

## Executive Summary
[3-5 sentences summarizing key findings and recommendations]

## Key Findings
1. [Finding 1 - one sentence]
2. [Finding 2 - one sentence]
3. [Finding 3 - one sentence]

## Background
[Context needed to understand the analysis]

## Methodology
[How the analysis was conducted]

## Detailed Findings
### Finding 1: [Title]
[Detailed analysis]

### Finding 2: [Title]
[Detailed analysis]

## Recommendations
| Priority | Recommendation | Effort | Impact |
|----------|----------------|--------|--------|
| 1 | [Recommendation] | [S/M/L] | [High/Med/Low] |

## Appendix
- Raw data
- Detailed calculations
- References
```

---

## ✅ QUICK ANALYSIS CHECKLIST

```markdown
## Analysis Checklist: [Topic]

### Scoping
- [ ] Primary question defined
- [ ] Sub-questions identified
- [ ] Stakeholders mapped
- [ ] Timeline set

### Research
- [ ] Primary sources reviewed
- [ ] Code/data examined
- [ ] Experts consulted
- [ ] Historical data gathered

### Analysis
- [ ] Patterns identified
- [ ] Root causes determined
- [ ] Options compared
- [ ] Costs/benefits quantified

### Validation
- [ ] Assumptions documented
- [ ] Findings peer-reviewed
- [ ] Confidence levels stated
- [ ] Gaps acknowledged

### Output
- [ ] Findings documented
- [ ] Recommendations prioritized
- [ ] Report formatted
- [ ] Stakeholders briefed
```

---

## 🛠️ ANALYSIS TOOLS & TECHNIQUES

### Code Analysis
| Tool | Purpose |
|------|---------|
| `grep_search` | Find patterns in code |
| `view_file_outline` | Understand structure |
| `view_code_item` | Deep dive into functions |
| ESLint/TypeScript | Static analysis |
| SonarQube | Code quality metrics |

### Data Analysis
| Tool | Purpose |
|------|---------|
| SQL queries | Database analysis |
| Log aggregation | Pattern finding |
| APM tools | Performance analysis |
| Spreadsheets | Calculations, charts |

### Visualization
| Type | Use Case |
|------|----------|
| Flowcharts | Process flows |
| Sequence diagrams | Interactions |
| ER diagrams | Data models |
| Timeline | Event sequence |
| Heatmaps | Patterns |

---

## 📚 OUTPUT ARTIFACTS

1. **ANALYSIS_REPORT.md** - Comprehensive findings
2. **FINDINGS.md** - Key discoveries summarized
3. **RECOMMENDATIONS.md** - Prioritized action items
4. **DATA/** - Supporting data and evidence
5. **DIAGRAMS/** - Visualizations
6. **METHODOLOGY.md** - How analysis was conducted

---

## 🎯 ANALYSIS ANTI-PATTERNS TO AVOID

| Anti-Pattern | Description | Remedy |
|--------------|-------------|--------|
| **Confirmation Bias** | Finding what you expect | Seek disconfirming evidence |
| **Analysis Paralysis** | Never concluding | Set time limits |
| **Cherry Picking** | Selective evidence | Document all findings |
| **Scope Creep** | Endless questions | Stick to original scope |
| **Recency Bias** | Overweighting recent data | Include historical context |
| **Authority Bias** | Trusting "experts" | Verify claims |
| **Availability Heuristic** | Overweighting memorable | Use systematic sampling |
