---
description: High-rigor planning assistant for upcoming feature changes.
---

# 📋 PLANNER WORKFLOW

This workflow performs **comprehensive planning** for features, projects, and technical initiatives. The goal is to create clear, actionable, risk-aware plans that set teams up for success.

**Expected Duration:** 2-4 hours per plan
**Output:** Implementation plan with scope, timeline, risks, and dependencies

---

## 🎯 ABSOLUTE RULES FOR PLANNING

1. **Start with why** - Business value before technical details
2. **Define done** - Clear acceptance criteria
3. **Scope ruthlessly** - Say no to scope creep
4. **Identify unknowns early** - Research before committing
5. **Build in buffer** - Plans always slip
6. **Dependencies first** - Know what blocks what
7. **Small batches** - Break big things into deployable chunks
8. **Validate assumptions** - Don't plan on hope

---

## 👥 PLANNING COUNCIL (12 ROLES)

### Product & Business
1. **Product Manager** - Business value, priorities, stakeholders
2. **Business Analyst** - Requirements, acceptance criteria
3. **UX Designer** - User experience, flows

### Technical
4. **Tech Lead** - Technical approach, architecture
5. **Senior Developer** - Implementation complexity
6. **DevOps** - Deployment, infrastructure needs

### Quality & Risk
7. **QA Lead** - Test strategy, quality gates
8. **Security** - Security requirements
9. **Risk Manager** - Risks and mitigations

### Delivery
10. **Project Manager** - Timeline, resources
11. **Scrum Master** - Process, blockers
12. **Stakeholder Rep** - Business approval

---

## 📋 PHASE 1: CONTEXT GATHERING

### 1.1 Problem Definition
```markdown
## Problem Statement

### The Problem
[1-2 sentences describing the problem]

### Impact
- Users affected: [Number/percentage]
- Business impact: [Revenue, satisfaction, etc.]
- Current workaround: [If any]

### Success Metrics
| Metric | Current | Target | How Measured |
|--------|---------|--------|--------------|
| [Metric 1] | [Current] | [Target] | [Method] |

### Why Now?
[Why this is a priority now]
```

### 1.2 Requirements
```markdown
## Requirements

### Functional Requirements
| ID | Requirement | Priority | Notes |
|----|-------------|----------|-------|
| FR1 | [Requirement] | Must | |
| FR2 | [Requirement] | Should | |

### Non-Functional Requirements
| Requirement | Target | Priority |
|-------------|--------|----------|
| Performance | [Target] | Must |
| Security | [Target] | Must |
| Scalability | [Target] | Should |

### Out of Scope
- [Explicitly not included]
- [Explicitly not included]
```

---

## 📋 PHASE 2: SOLUTION DESIGN

### 2.1 Proposed Solution
```markdown
## Solution Overview

### Approach
[High-level description of the solution]

### Components
1. [Component 1] - [Purpose]
2. [Component 2] - [Purpose]

### Alternatives Considered
| Option | Pros | Cons | Decision |
|--------|------|------|----------|
| Option A | [Pros] | [Cons] | Selected |
| Option B | [Pros] | [Cons] | Rejected |
```

### 2.2 Technical Design
```markdown
## Technical Approach

### Architecture Changes
[Description of changes]

### New Components
| Component | Type | Purpose |
|-----------|------|---------|
| [Component] | [API/Service/UI] | [Purpose] |

### Data Model Changes
| Entity | Change | Migration |
|--------|--------|-----------|
| [Entity] | [Add/Modify] | [Strategy] |

### API Changes
| Endpoint | Method | Change |
|----------|--------|--------|
| [Endpoint] | [Method] | [New/Modified] |
```

---

## 📋 PHASE 3: TASK BREAKDOWN

### 3.1 Work Breakdown Structure
```markdown
## Tasks

### Epic: [Feature Name]

#### Phase 1: Foundation
- [ ] Task 1.1: [Description] - [Estimate]
- [ ] Task 1.2: [Description] - [Estimate]
- [ ] Task 1.3: Tests for Phase 1 - [Estimate]

#### Phase 2: Core Logic
- [ ] Task 2.1: [Description] - [Estimate]
- [ ] Task 2.2: [Description] - [Estimate]
- [ ] Task 2.3: Tests for Phase 2 - [Estimate]

#### Phase 3: Integration
- [ ] Task 3.1: [Description] - [Estimate]
- [ ] Task 3.2: E2E tests - [Estimate]
- [ ] Task 3.3: Documentation - [Estimate]
```

### 3.2 Dependencies
```markdown
## Dependencies

### Internal Dependencies
| Task | Depends On | Blocked By |
|------|------------|------------|
| Task 2.1 | Task 1.1 | - |
| Task 3.1 | Task 2.1, 2.2 | - |

### External Dependencies
| Dependency | Team/System | Status | Risk |
|------------|-------------|--------|------|
| API access | Team X | Pending | Medium |
| Design specs | UX | Approved | Low |

### Dependency Diagram
```mermaid
graph LR
    A[Task 1.1] --> B[Task 2.1]
    A --> C[Task 2.2]
    B --> D[Task 3.1]
    C --> D
```
```

---

## 📋 PHASE 4: ESTIMATION

### 4.1 Effort Estimation
```markdown
## Estimates

### Task Estimates
| Task | Optimistic | Realistic | Pessimistic | Final |
|------|------------|-----------|-------------|-------|
| Task 1.1 | 2h | 4h | 8h | 4h |
| Task 1.2 | 1d | 2d | 4d | 2d |

### Total Effort
- Development: [X] days
- Testing: [X] days
- Documentation: [X] days
- Buffer (20%): [X] days
- **Total**: [X] days

### Estimation Confidence
- [ ] Tasks well-understood (High)
- [ ] Some unknowns (Medium)
- [ ] Many unknowns (Low - needs spike)
```

### 4.2 Timeline
```markdown
## Timeline

### Milestones
| Milestone | Target Date | Deliverable |
|-----------|-------------|-------------|
| Design approved | [Date] | Tech design doc |
| Phase 1 complete | [Date] | Foundation code |
| Phase 2 complete | [Date] | Core features |
| Testing complete | [Date] | QA sign-off |
| Release | [Date] | Production deploy |

### Gantt View
```
Week 1  |████████ Phase 1
Week 2  |    ████████████ Phase 2
Week 3  |        ████████ Phase 3
Week 4  |            ████ Testing
```
```

---

## 📋 PHASE 5: RISK MANAGEMENT

### 5.1 Risk Assessment
```markdown
## Risks

### Risk Register
| ID | Risk | Probability | Impact | Score | Mitigation |
|----|------|-------------|--------|-------|------------|
| R1 | [Risk] | High | High | 9 | [Mitigation] |
| R2 | [Risk] | Medium | High | 6 | [Mitigation] |
| R3 | [Risk] | Low | Medium | 2 | Accept |

### Scoring: Probability × Impact (1-3 each)
- 7-9: Critical - Must mitigate
- 4-6: Significant - Should mitigate
- 1-3: Minor - Monitor

### Contingency Plans
| Risk | Trigger | Response |
|------|---------|----------|
| R1 | [Trigger] | [Response] |
```

### 5.2 Assumptions
```markdown
## Assumptions

### Technical Assumptions
| Assumption | If Wrong | Validation |
|------------|----------|------------|
| API supports X | Redesign needed | Check API docs |
| DB handles load | Perf issues | Load test |

### Business Assumptions
| Assumption | If Wrong | Validation |
|------------|----------|------------|
| Users want X | Low adoption | User research |
```

---

## 📋 PHASE 6: ROLLOUT PLAN

### 6.1 Deployment Strategy
```markdown
## Deployment Plan

### Strategy: [Canary/Blue-Green/Rolling]

### Rollout Phases
| Phase | Audience | Duration | Success Criteria |
|-------|----------|----------|------------------|
| 1 | Internal team | 1 day | No errors |
| 2 | 5% users | 3 days | Error rate < 1% |
| 3 | 50% users | 1 week | Metrics stable |
| 4 | 100% users | - | Full rollout |

### Feature Flags
| Flag | Purpose | Default |
|------|---------|---------|
| feature_x_enabled | Main toggle | false |
```

### 6.2 Rollback Plan
```markdown
## Rollback Plan

### Rollback Triggers
- Error rate > 5%
- Latency p99 > 2s
- Customer complaints > X

### Rollback Steps
1. Disable feature flag
2. Verify feature disabled
3. Monitor metrics
4. If needed: revert deployment
5. Communicate to stakeholders
```

---

## ✅ PLANNING CHECKLIST

```markdown
## Plan Review Checklist

### Problem
- [ ] Problem clearly defined
- [ ] Success metrics identified
- [ ] Business value justified

### Solution
- [ ] Approach documented
- [ ] Alternatives considered
- [ ] Technical design reviewed

### Execution
- [ ] Tasks broken down
- [ ] Dependencies mapped
- [ ] Estimates provided
- [ ] Timeline realistic

### Risk
- [ ] Risks identified
- [ ] Mitigations planned
- [ ] Assumptions documented

### Delivery
- [ ] Rollout plan defined
- [ ] Rollback plan ready
- [ ] Communication plan set
```

---

## 📚 OUTPUT ARTIFACTS

1. **implementation_plan.md** - Full plan document
2. **tech_design.md** - Technical approach
3. **task_breakdown.md** - Detailed tasks
4. **risk_register.md** - Risks and mitigations
