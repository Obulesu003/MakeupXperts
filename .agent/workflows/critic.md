---
description: Constructive reviewer that stress-tests planning documents before implementation.
---

# 🔍 CRITIC WORKFLOW

This workflow performs **rigorous stress-testing** of planning documents, implementation proposals, architecture decisions, and technical designs **before implementation begins**. The goal is to identify flaws, gaps, risks, and edge cases that would be costly to fix later.

**Expected Duration:** 1-3 hours per document
**Output:** Annotated critique with severity ratings, questions, and recommendations

---

## 🎯 ABSOLUTE RULES FOR CRITICISM

1. **Be constructively brutal** - Find every flaw, but suggest fixes
2. **Assume adversarial conditions** - What if every assumption is wrong?
3. **Question every decision** - "Why this approach over alternatives?"
4. **Think in failure modes** - What breaks first? What cascades?
5. **Consider scale** - Does this work at 10x, 100x, 1000x?
6. **Check for unknowns** - What questions aren't being asked?
7. **Validate against reality** - Is this based on experience or hope?
8. **Time-box criticism** - Don't block progress indefinitely

---

## 👥 CRITIC COUNCIL (16 ROLES)

Simulate criticism from ALL of these perspectives:

### Technical Critics
1. **Principal Engineer** - Architecture, scalability, technical debt
2. **Staff Security Engineer** - Attack vectors, compliance gaps
3. **Database Architect** - Data model flaws, query performance
4. **Distributed Systems Expert** - Race conditions, consistency, failure modes
5. **Performance Engineer** - Bottlenecks, scalability limits
6. **DevOps Lead** - Deployability, operational burden

### Product & Business Critics
7. **Product Manager** - User value, prioritization, scope creep
8. **UX Researcher** - User needs, usability concerns
9. **Business Analyst** - ROI, opportunity cost, market timing
10. **Legal/Compliance** - Regulatory risks, liability exposure

### Risk & Quality Critics
11. **QA Architect** - Test coverage gaps, edge cases
12. **Risk Manager** - Probability × Impact analysis
13. **Incident Commander** - Failure detection, recovery procedures
14. **FinOps Analyst** - Cost implications, budget surprises

### Devil's Advocates
15. **Skeptical Stakeholder** - "Why should I fund this?"
16. **Experienced Pessimist** - "I've seen this fail before because..."

---

## 📋 PHASE 0: DOCUMENT PREPARATION

### 0.1 Identify Document Type
- [ ] Implementation Plan
- [ ] Architecture Decision Record (ADR)
- [ ] Technical Design Document
- [ ] Feature Specification
- [ ] API Design
- [ ] Database Schema
- [ ] Infrastructure Proposal
- [ ] Security Assessment
- [ ] Migration Plan

### 0.2 Establish Context
- [ ] What problem is being solved?
- [ ] Who are the stakeholders?
- [ ] What are the constraints?
- [ ] What is the timeline?
- [ ] What is the risk tolerance?

### 0.3 Gather Background
- [ ] Related existing systems
- [ ] Previous attempts (if any)
- [ ] Industry standards/patterns
- [ ] Competitor approaches

---

## 🔬 PHASE 1: STRUCTURAL ANALYSIS

### 1.1 Document Completeness Check

**Required Sections:**
- [ ] Problem Statement - Is the problem clearly defined?
- [ ] Goals/Success Criteria - Are they measurable?
- [ ] Non-Goals - What's explicitly out of scope?
- [ ] Proposed Solution - Is it concrete, not vague?
- [ ] Alternatives Considered - Were options evaluated?
- [ ] Trade-offs - Are pros/cons acknowledged?
- [ ] Risks & Mitigations - Are risks identified?
- [ ] Timeline/Milestones - Are they realistic?
- [ ] Dependencies - Are blockers identified?
- [ ] Rollback Plan - Can we undo this?

**Common Missing Sections:**
- [ ] Security implications
- [ ] Performance requirements
- [ ] Monitoring/Observability plan
- [ ] Cost analysis
- [ ] Data migration strategy
- [ ] Feature flag/rollout strategy
- [ ] Documentation updates needed

### 1.2 Clarity Assessment

| Criterion | Rating (1-5) | Notes |
|-----------|--------------|-------|
| Problem clearly stated | | |
| Solution clearly described | | |
| Technical details sufficient | | |
| Non-technical summary present | | |
| Diagrams/visuals helpful | | |
| Jargon explained | | |
| Assumptions stated explicitly | | |

---

## ❓ PHASE 2: ASSUMPTION CHALLENGING

### 2.1 List All Assumptions

Extract every assumption from the document:

```markdown
| # | Assumption | Evidence | Risk if Wrong | Mitigation |
|---|------------|----------|---------------|------------|
| 1 | "Users will..." | Survey data? | High | A/B test |
| 2 | "The API can..." | Load tested? | Medium | Fallback |
| 3 | "This takes 2 weeks" | Based on? | Medium | Buffer |
```

### 2.2 Challenge Each Assumption

For each assumption, ask:
- [ ] What evidence supports this?
- [ ] What would invalidate this?
- [ ] What happens if this is wrong?
- [ ] How can we validate this early?
- [ ] Is this assumption hidden or explicit?

### 2.3 Common Dangerous Assumptions

- [ ] "Performance won't be an issue" - Have you load tested?
- [ ] "Users will understand" - Have you user tested?
- [ ] "We can fix it later" - Technical debt acknowledged?
- [ ] "The third-party API is reliable" - What's their SLA?
- [ ] "This is a simple change" - Where have I heard that before?
- [ ] "We have enough time" - Buffer included?
- [ ] "The team knows this tech" - Learning curve factored?

---

## 💥 PHASE 3: FAILURE MODE ANALYSIS

### 3.1 Pre-Mortem Exercise

Imagine the project has FAILED. Answer:

```markdown
## Pre-Mortem: What Went Wrong?

### Technical Failures
- [ ] Performance collapsed at scale because...
- [ ] Security breach occurred because...
- [ ] Data was corrupted/lost because...
- [ ] Integration broke because...
- [ ] Deployment failed because...

### Process Failures
- [ ] Timeline slipped because...
- [ ] Requirements changed because...
- [ ] Team burned out because...
- [ ] Stakeholder rejected because...
- [ ] Budget overran because...

### External Failures
- [ ] Dependency failed because...
- [ ] Market changed because...
- [ ] Regulatory landscape shifted because...
- [ ] Competition moved faster because...
```

### 3.2 Failure Impact Assessment

| Failure Mode | Probability | Impact | Detection Time | Recovery Time |
|--------------|-------------|--------|----------------|---------------|
| DB overload | Medium | High | 5 min | 30 min |
| Auth bypass | Low | Critical | Unknown | 1 hour |
| Data corruption | Low | Critical | Hours | Days |

### 3.3 Cascading Failures

```mermaid
graph TD
    A[Initial Failure] --> B[Service A Down]
    B --> C[Service B Timeout]
    C --> D[Queue Backlog]
    D --> E[Complete Outage]
```

- [ ] Are failure cascades identified?
- [ ] Are circuit breakers planned?
- [ ] Are blast radii understood?

---

## 🔄 PHASE 4: ALTERNATIVE ANALYSIS

### 4.1 Challenge the Proposed Solution

For the proposed approach:
| Question | Answer |
|----------|--------|
| Why this tech stack? | |
| Why not a simpler approach? | |
| Why not buy instead of build? | |
| Why not defer this? | |
| What's the opportunity cost? | |

### 4.2 Document Alternatives Not Considered

- [ ] Alternative 1: [Describe]
  - Pros: 
  - Cons:
  - Why rejected:

- [ ] Alternative 2: [Describe]
  - Pros:
  - Cons:
  - Why rejected:

### 4.3 Decision Matrix

| Criterion | Weight | Option A | Option B | Option C |
|-----------|--------|----------|----------|----------|
| Complexity | 20% | 3 | 5 | 4 |
| Time to implement | 25% | 4 | 2 | 3 |
| Maintainability | 20% | 4 | 3 | 5 |
| Scalability | 15% | 3 | 5 | 4 |
| Cost | 20% | 4 | 3 | 3 |
| **Weighted Score** | | **3.6** | **3.4** | **3.8** |

---

## 📏 PHASE 5: SCOPE & ESTIMATION CRITIQUE

### 5.1 Scope Creep Detection

- [ ] Are boundaries clearly defined?
- [ ] Is there a "Phase 2" dump for scope creep?
- [ ] Are nice-to-haves separated from must-haves?
- [ ] Is the MVP clearly defined?

### 5.2 Estimation Audit

| Task | Estimated | Historical Accuracy | Suggested Multiplier |
|------|-----------|---------------------|----------------------|
| Backend | 2 weeks | 60% accurate | 1.5x = 3 weeks |
| Frontend | 1 week | 80% accurate | 1.25x = 1.25 weeks |
| Testing | 3 days | 40% accurate | 2x = 6 days |

### 5.3 Common Estimation Errors

- [ ] **Planning fallacy** - Best case treated as baseline
- [ ] **Missing tasks** - Integration, testing, documentation
- [ ] **Dependency underestimation** - Waiting on others
- [ ] **Context switching** - Not 100% dedicated
- [ ] **Unknown unknowns** - No buffer for surprises
- [ ] **Ramp-up time** - New tech learning curve

### 5.4 Suggested Estimation Formula

```
Realistic = Optimistic × 1.5 + Buffer (20%)
Worst Case = Optimistic × 2.5
```

---

## 🔒 PHASE 6: SECURITY CRITIQUE

### 6.1 Security Checklist for Design

- [ ] **Authentication** - How are users verified?
- [ ] **Authorization** - How is access controlled?
- [ ] **Data Protection** - Encryption at rest/transit?
- [ ] **Input Validation** - All inputs sanitized?
- [ ] **Output Encoding** - XSS prevention?
- [ ] **Secrets Management** - No hardcoded secrets?
- [ ] **Audit Logging** - Actions traceable?
- [ ] **Rate Limiting** - Abuse prevention?

### 6.2 STRIDE Analysis

| Threat | Applicable? | Mitigation Planned? |
|--------|-------------|---------------------|
| **S**poofing | | |
| **T**ampering | | |
| **R**epudiation | | |
| **I**nformation Disclosure | | |
| **D**enial of Service | | |
| **E**levation of Privilege | | |

### 6.3 Security Questions

- [ ] What's the most sensitive data touched?
- [ ] What's the blast radius if compromised?
- [ ] Who has access to production?
- [ ] How are credentials rotated?
- [ ] Is there an incident response plan?

---

## ⚡ PHASE 7: PERFORMANCE & SCALABILITY CRITIQUE

### 7.1 Performance Questions

- [ ] What's the expected load? (requests/second)
- [ ] What's the acceptable latency? (p50, p95, p99)
- [ ] What's the data volume? (now vs. 1 year)
- [ ] Where are the bottlenecks?
- [ ] Is caching planned?
- [ ] Is async processing used where appropriate?

### 7.2 Scalability Critique

| Dimension | Current Plan | 10x Scale | 100x Scale |
|-----------|--------------|-----------|------------|
| Database | Single node | ? | ? |
| Application | 2 instances | ? | ? |
| Storage | 100 GB | ? | ? |
| Cost | $500/mo | ? | ? |

### 7.3 Common Scalability Mistakes

- [ ] N+1 query patterns
- [ ] Unbounded queries (no pagination)
- [ ] Synchronous blocking operations
- [ ] Single points of failure
- [ ] No connection pooling
- [ ] No read replicas for heavy reads
- [ ] No CDN for static assets

---

## 🤔 PHASE 8: DEVIL'S ADVOCATE QUESTIONS

### 8.1 Hard Questions to Ask

```markdown
## The Hard Questions

1. "What's the weakest part of this plan?"

2. "If we had half the time, what would we cut?"

3. "What will make us regret this in 6 months?"

4. "What's the riskiest assumption?"

5. "What happens if the key person leaves?"

6. "What does the skeptical stakeholder need to see?"

7. "What's the minimum viable version of this?"

8. "What are we definitely overthinking?"

9. "What are we definitely underthinking?"

10. "If this fails, what will be the root cause?"
```

### 8.2 Red Team Prompts

- [ ] "I'm an attacker - how do I exploit this?"
- [ ] "I'm a competitor - how do I beat this?"
- [ ] "I'm a disgruntled employee - how do I sabotage this?"
- [ ] "I'm a regulator - what's non-compliant?"
- [ ] "I'm a user - why would I hate this?"

### 8.3 Historical Failures to Reference

- [ ] "Remember when X happened? Are we repeating that?"
- [ ] "This sounds like the Y project. What did we learn?"
- [ ] "Industry case study Z failed because..."

---

## 📊 PHASE 9: CRITIQUE OUTPUT FORMAT

### 9.1 Issue Severity Levels

| Level | Definition | Action Required |
|-------|------------|-----------------|
| 🔴 **BLOCKER** | Cannot proceed until resolved | Immediate |
| 🟠 **CRITICAL** | High risk, must address before launch | This sprint |
| 🟡 **MAJOR** | Should address, significant impact | Before launch |
| 🟢 **MINOR** | Nice to address, low impact | Backlog |
| ⚪ **SUGGESTION** | Optional improvement | Consider |

### 9.2 Issue Format

```markdown
### [SEVERITY] Issue Title

**Location:** [Section/Page of document]

**Observation:** What is wrong or missing?

**Risk:** What could go wrong if not addressed?

**Recommendation:** Specific actionable fix

**Effort:** [S/M/L] to address
```

### 9.3 Critique Summary Template

```markdown
# CRITIQUE SUMMARY: [Document Name]

## Overall Assessment
[APPROVE / APPROVE WITH CHANGES / REQUEST REVISIONS / REJECT]

## Summary Statistics
- 🔴 Blockers: X
- 🟠 Critical: X
- 🟡 Major: X
- 🟢 Minor: X
- ⚪ Suggestions: X

## Top 3 Concerns
1. [Most important issue]
2. [Second most important]
3. [Third most important]

## Must Address Before Approval
- [ ] Issue 1
- [ ] Issue 2
- [ ] Issue 3

## Strengths
- [What's good about the plan]
- [What's well thought out]

## Questions Requiring Answers
1. [Question needing clarification]
2. [Question needing clarification]
```

---

## 🔄 PHASE 10: FEEDBACK DELIVERY

### 10.1 Constructive Feedback Principles

1. **Specific** - Not "this is bad" but "line 47 has X issue"
2. **Actionable** - Every criticism has a suggested fix
3. **Prioritized** - Clear what's blocking vs. nice-to-have
4. **Balanced** - Acknowledge strengths, not just flaws
5. **Timely** - Don't delay, but don't rush

### 10.2 Framing Techniques

**Instead of:**
- "This won't work" → "This works if X, but consider Y"
- "You forgot X" → "Adding X would strengthen this"
- "This is wrong" → "The current approach assumes X, but Y is also possible"

### 10.3 Collaborative Critique Session

```markdown
## Critique Meeting Agenda

1. **Author presents** (10 min)
   - Summary of proposal
   - Key decisions made
   - Known concerns

2. **Clarifying questions** (10 min)
   - No criticism yet
   - Understand intent

3. **Written critique review** (15 min)
   - Walk through issues
   - Author can respond

4. **Discussion** (15 min)
   - Debate key issues
   - Reach consensus

5. **Action items** (10 min)
   - What needs to change?
   - Who does what?
   - When to reconvene?
```

---

## ✅ QUICK CRITIQUE CHECKLIST

```markdown
## [DOCUMENT NAME] Quick Critique

### Completeness
- [ ] Problem clearly defined
- [ ] Solution clearly described
- [ ] Alternatives considered
- [ ] Risks identified
- [ ] Timeline realistic
- [ ] Rollback plan exists

### Technical Soundness
- [ ] Architecture appropriate
- [ ] Security addressed
- [ ] Performance considered
- [ ] Scalability planned
- [ ] Testing strategy defined

### Assumptions
- [ ] All assumptions listed
- [ ] Assumptions validated
- [ ] Failure modes considered

### Scope
- [ ] Boundaries clear
- [ ] MVP defined
- [ ] Estimates realistic

### Stakeholders
- [ ] All stakeholders considered
- [ ] Success criteria agreed
- [ ] Communication plan exists

### Verdict
- [ ] APPROVE
- [ ] APPROVE WITH CHANGES
- [ ] REQUEST REVISIONS
- [ ] REJECT
```

---

## 🧠 COGNITIVE BIASES TO WATCH FOR

| Bias | Description | Counter |
|------|-------------|---------|
| **Anchoring** | Fixating on first estimate | Get multiple estimates |
| **Confirmation** | Seeking supporting evidence | Actively seek contradictions |
| **Sunk Cost** | "We've already invested..." | Evaluate future only |
| **Optimism** | Underestimating challenges | Pre-mortem exercise |
| **Groupthink** | Avoiding conflict | Anonymous feedback |
| **IKEA Effect** | Overvaluing own creation | External review |
| **Planning Fallacy** | Underestimating time | Use reference class |
| **Dunning-Kruger** | Overconfidence in unfamiliar | Consult experts |

---

## 📚 CRITIQUE TEMPLATES BY DOCUMENT TYPE

### Implementation Plan Critique
```markdown
- [ ] Problem-solution fit
- [ ] Technical approach sound
- [ ] Timeline achievable
- [ ] Dependencies identified
- [ ] Risks mitigated
- [ ] Rollback possible
```

### Architecture Decision Record (ADR)
```markdown
- [ ] Context complete
- [ ] Decision clear
- [ ] Alternatives considered
- [ ] Consequences understood
- [ ] Reversibility assessed
```

### API Design
```markdown
- [ ] RESTful principles followed
- [ ] Versioning strategy
- [ ] Error handling consistent
- [ ] Rate limiting planned
- [ ] Authentication scheme
- [ ] Backward compatibility
```

### Database Schema
```markdown
- [ ] Normalization appropriate
- [ ] Indexes defined
- [ ] Constraints enforced
- [ ] Migration strategy
- [ ] Backup/recovery plan
```

### Migration Plan
```markdown
- [ ] Data integrity guaranteed
- [ ] Rollback procedure
- [ ] Downtime minimized
- [ ] Testing strategy
- [ ] Communication plan
```

---

## 🚫 COMMON PLAN FAILURES

| Pattern | Symptom | Remedy |
|---------|---------|--------|
| **Kitchen Sink** | Everything in v1 | Define MVP ruthlessly |
| **Bikeshedding** | Weeks on icons, hours on security | Time-box decisions |
| **Happy Path Only** | No error handling | Pre-mortem exercise |
| **Resume-Driven** | Using trendy tech | Justify every choice |
| **Big Bang** | All or nothing | Incremental delivery |
| **Copy-Paste** | "Google does it" | Context matters |
| **Heroics Assumed** | "We'll crunch" | Plan sustainable pace |

---

## 🎯 OUTPUT ARTIFACTS

1. **CRITIQUE_REPORT.md** - All issues with evidence
2. **QUESTIONS.md** - Clarifications needed
3. **RECOMMENDATIONS.md** - Suggested improvements
4. **VERDICT.md** - Final assessment with conditions
