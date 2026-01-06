---
description: Product roadmap mode. Defines vision, epics, and strategic priorities.
---

# 🗺️ ROADMAP WORKFLOW

This workflow creates and maintains **strategic product roadmaps** that align business goals with technical execution, communicating vision and priorities to all stakeholders.

**Expected Duration:** 4-8 hours for initial roadmap
**Output:** Product roadmap with epics, timeline, and dependencies

---

## 🎯 ABSOLUTE RULES FOR ROADMAPPING

1. **Outcomes over outputs** - Focus on goals, not features
2. **Flexible dates** - Roadmaps are not schedules
3. **Living document** - Update regularly
4. **Stakeholder aligned** - Everyone understands priorities
5. **Capacity aware** - Don't overcommit
6. **Dependencies visible** - Know what blocks what
7. **Strategic, not tactical** - Epics, not tasks
8. **Evidence-based** - Data drives priorities

---

## 👥 ROADMAP COUNCIL (10 ROLES)

### Business Strategy
1. **CEO/Founder** - Vision and strategy
2. **Product Lead** - Product direction
3. **Sales Lead** - Customer needs
4. **Marketing Lead** - Market positioning

### Execution
5. **Engineering Lead** - Technical feasibility
6. **Design Lead** - User experience
7. **Data Lead** - Analytics and insights

### Operations
8. **Operations Lead** - Operational readiness
9. **Finance** - Budget and ROI
10. **Customer Success** - User feedback

---

## 📋 PHASE 1: VISION & STRATEGY

### 1.1 Product Vision
```markdown
## Product Vision

### Vision Statement
[One sentence describing the ultimate goal]

### Mission
[How we achieve the vision]

### Target Audience
| Segment | Description | Priority |
|---------|-------------|----------|
| [Segment 1] | [Description] | Primary |
| [Segment 2] | [Description] | Secondary |

### Value Proposition
For [target customer] who [need/want],
our [product] is a [category]
that [key benefit].
Unlike [competitor],
we [key differentiator].
```

### 1.2 Strategic Themes
```markdown
## Strategic Themes

### Theme 1: [Name]
**Goal**: [What we're trying to achieve]
**Metric**: [How we measure success]
**Timeframe**: [When]

### Theme 2: [Name]
**Goal**: [What we're trying to achieve]
**Metric**: [How we measure success]
**Timeframe**: [When]

### Theme 3: [Name]
**Goal**: [What we're trying to achieve]
**Metric**: [How we measure success]
**Timeframe**: [When]
```

---

## 📋 PHASE 2: EPIC DEFINITION

### 2.1 Epic Template
```markdown
## Epic: [Name]

### Overview
**Theme**: [Strategic theme this supports]
**Owner**: [Product owner]
**Status**: [Idea/Planned/In Progress/Done]

### Problem Statement
[What problem does this solve]

### Success Criteria
| Metric | Current | Target |
|--------|---------|--------|
| [Metric] | [Current] | [Goal] |

### Scope
**Included**:
- [Feature 1]
- [Feature 2]

**Excluded**:
- [Explicitly not included]

### Dependencies
- [ ] [Dependency 1]
- [ ] [Dependency 2]

### Estimate
**T-Shirt Size**: [S/M/L/XL]
**Team Weeks**: [Estimate]

### Risks
| Risk | Impact | Mitigation |
|------|--------|------------|
| [Risk] | [Impact] | [Mitigation] |
```

### 2.2 Epic Prioritization (RICE)
```markdown
## RICE Scoring

| Epic | Reach | Impact | Confidence | Effort | Score |
|------|-------|--------|------------|--------|-------|
| [Epic 1] | 1000 | 2 | 80% | 2 | 800 |
| [Epic 2] | 500 | 3 | 90% | 4 | 337 |

### Scoring Guide
- **Reach**: Users affected per quarter
- **Impact**: 3=Massive, 2=High, 1=Medium, 0.5=Low
- **Confidence**: Percentage (100%, 80%, 50%)
- **Effort**: Person-months

**Formula**: (Reach × Impact × Confidence) / Effort
```

---

## 📋 PHASE 3: TIMELINE PLANNING

### 3.1 Roadmap Timeline
```markdown
## Roadmap Timeline

### Now (Current Quarter)
| Epic | Status | Owner | Progress |
|------|--------|-------|----------|
| [Epic 1] | In Progress | @name | 50% |
| [Epic 2] | Planning | @name | 10% |

### Next (Next Quarter)
| Epic | Confidence | Dependencies |
|------|------------|--------------|
| [Epic 3] | High | [Dependency] |
| [Epic 4] | Medium | [Dependency] |

### Later (Future)
| Epic | Confidence | Notes |
|------|------------|-------|
| [Epic 5] | Low | Needs research |
| [Epic 6] | Low | Market dependent |

### Visual Timeline
```
       Q1          Q2          Q3          Q4
NOW    |████████████|           |           |
       | Epic 1     |           |           |
       |   |████████████████|   |           |
       |   | Epic 2            |           |
NEXT   |           |████████████|           |
       |           | Epic 3     |           |
LATER  |           |           |████████████|
       |           |           | Epic 5     |
```
```

### 3.2 Dependencies Map
```markdown
## Dependency Map

```mermaid
graph LR
    A[Epic 1: Foundation] --> B[Epic 2: Core Feature]
    A --> C[Epic 3: Integration]
    B --> D[Epic 4: Scale]
    C --> D
    D --> E[Epic 5: Advanced]
```

### Dependency Table
| Epic | Depends On | Blocks |
|------|------------|--------|
| Epic 1 | None | Epic 2, 3 |
| Epic 2 | Epic 1 | Epic 4 |
| Epic 3 | Epic 1 | Epic 4 |
| Epic 4 | Epic 2, 3 | Epic 5 |
```

---

## 📋 PHASE 4: CAPACITY PLANNING

### 4.1 Team Capacity
```markdown
## Team Capacity

### Team Composition
| Role | Count | Capacity/Quarter |
|------|-------|------------------|
| Backend | 3 | 9 person-months |
| Frontend | 2 | 6 person-months |
| QA | 1 | 3 person-months |
| DevOps | 1 | 3 person-months |

### Capacity Allocation
| Quarter | Available | Planned | Buffer | Util% |
|---------|-----------|---------|--------|-------|
| Q1 | 21 pm | 18 pm | 3 pm | 86% |
| Q2 | 21 pm | 17 pm | 4 pm | 81% |
```

### 4.2 Resource Conflicts
```markdown
## Resource Analysis

### Skill Requirements
| Epic | Backend | Frontend | DevOps | QA |
|------|---------|----------|--------|-----|
| Epic 1 | 2pm | 1pm | 0.5pm | 1pm |
| Epic 2 | 3pm | 2pm | 0.5pm | 1pm |

### Conflicts
| Quarter | Skill | Demand | Capacity | Gap |
|---------|-------|--------|----------|-----|
| Q2 | Backend | 8pm | 6pm | -2pm |

### Mitigation
- Option 1: Delay Epic X
- Option 2: Hire contractor
- Option 3: Reduce scope
```

---

## 📋 PHASE 5: COMMUNICATION

### 5.1 Roadmap Views
```markdown
## Roadmap Views

### Executive View
High-level strategic themes and outcomes
- Theme 1: [Outcome] - Q1-Q2
- Theme 2: [Outcome] - Q2-Q3

### Stakeholder View
Epics with rough timelines
| Epic | Quarter | Value |
|------|---------|-------|
| [Epic] | Q1 | [Value] |

### Engineering View
Epics with dependencies and estimates
| Epic | Dependencies | T-Shirt | Tech Debt |
|------|--------------|---------|-----------|
| [Epic] | [Deps] | L | 20% |
```

### 5.2 Change Communication
```markdown
## Roadmap Change Log

| Date | Change | Reason | Impact |
|------|--------|--------|--------|
| [Date] | Moved Epic X to Q3 | Resource constraint | Low |
| [Date] | Added Epic Y | Customer demand | None |
| [Date] | Removed Epic Z | Strategy change | Medium |
```

---

## 📋 PHASE 6: REVIEW & UPDATE

### 6.1 Quarterly Review
```markdown
## Quarterly Roadmap Review

### What We Delivered
| Epic | Planned | Actual | Notes |
|------|---------|--------|-------|
| [Epic] | Q1 | Q1 | On time |
| [Epic] | Q1 | Q2 | Delayed |

### What Changed
- [Change 1] - Reason
- [Change 2] - Reason

### Next Quarter Focus
1. [Priority 1]
2. [Priority 2]
3. [Priority 3]

### Lessons Learned
- [Lesson 1]
- [Lesson 2]
```

---

## ✅ ROADMAP CHECKLIST

```markdown
## Roadmap Checklist

### Strategy
- [ ] Vision defined
- [ ] Themes identified
- [ ] OKRs aligned

### Content
- [ ] Epics defined
- [ ] Prioritization done (RICE)
- [ ] Dependencies mapped
- [ ] Estimates provided

### Planning
- [ ] Timeline created
- [ ] Capacity validated
- [ ] Conflicts resolved

### Communication
- [ ] Views created
- [ ] Stakeholders briefed
- [ ] Changelog maintained
```

---

## 📚 OUTPUT ARTIFACTS

1. **ROADMAP.md** - Master roadmap document
2. **EPICS/** - Individual epic definitions
3. **VISION.md** - Product vision and strategy
4. **CHANGELOG.md** - Roadmap changes over time
