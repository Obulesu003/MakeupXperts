---
description: Retrospective mode. Captures lessons learned and process improvements.
---

# 🔄 RETROSPECTIVE WORKFLOW

This workflow facilitates **structured reflection** on completed projects, sprints, or incidents to capture lessons learned and drive continuous improvement.

**Expected Duration:** 1-2 hours
**Output:** Retrospective report with action items

---

## 🎯 ABSOLUTE RULES FOR RETROSPECTIVES

1. **Blameless** - Focus on systems, not individuals
2. **Evidence-based** - Use data, not feelings
3. **Actionable** - Every insight needs an action
4. **Follow through** - Track action items to completion
5. **Safe space** - All perspectives valued
6. **Time-boxed** - Respect everyone's time
7. **Regular** - Retros are recurring, not one-off
8. **Inclusive** - All team members participate

---

## 👥 RETROSPECTIVE PARTICIPANTS (8 ROLES)

1. **Facilitator** - Guides discussion, keeps time
2. **Scribe** - Documents discussion
3. **Developers** - Technical perspective
4. **QA** - Quality perspective
5. **Product** - Business perspective
6. **DevOps** - Operations perspective
7. **Tech Lead** - Architecture perspective
8. **Manager** - Process perspective

---

## 📋 PHASE 1: PREPARATION

### 1.1 Gather Data
```markdown
## Sprint/Project Data

### Timeline
- Start date: [Date]
- End date: [Date]
- Duration: [X weeks]

### Metrics
| Metric | Target | Actual |
|--------|--------|--------|
| Story points completed | [X] | [Y] |
| Bugs found | < [X] | [Y] |
| On-time delivery | Yes | [Yes/No] |

### Key Events
| Date | Event | Impact |
|------|-------|--------|
| [Date] | [Event] | [Impact] |
```

### 1.2 Pre-Retro Survey
```markdown
## Pre-Retrospective Questions

Rate 1-5 (1=Poor, 5=Excellent):
- [ ] How well did we meet our goals?
- [ ] How was the team collaboration?
- [ ] How was our technical execution?
- [ ] How was our communication?
- [ ] How was our process efficiency?

Open questions:
- What was the best thing about this sprint?
- What was the most frustrating thing?
- If you could change one thing, what would it be?
```

---

## 📋 PHASE 2: REFLECTION FORMATS

### 2.1 Start-Stop-Continue
```markdown
## Start-Stop-Continue

### Start (Things to begin doing)
| Suggestion | Reason | Champion |
|------------|--------|----------|
| [Action] | [Why] | [Who] |

### Stop (Things to stop doing)
| Item | Reason | Impact |
|------|--------|--------|
| [Action] | [Why] | [Expected improvement] |

### Continue (Things working well)
| Item | Why It Works |
|------|--------------|
| [Action] | [Reason] |
```

### 2.2 4Ls (Liked, Learned, Lacked, Longed For)
```markdown
## 4Ls Retrospective

### Liked 👍
What did we enjoy?
- [Item 1]
- [Item 2]

### Learned 📚
What did we learn?
- [Item 1]
- [Item 2]

### Lacked 😕
What was missing?
- [Item 1]
- [Item 2]

### Longed For 🌟
What do we wish we had?
- [Item 1]
- [Item 2]
```

### 2.3 Sailboat
```markdown
## Sailboat Retrospective

### ⛵ Wind (What pushed us forward)
- [Positive force 1]
- [Positive force 2]

### ⚓ Anchor (What held us back)
- [Impediment 1]
- [Impediment 2]

### 🪨 Rocks (Risks ahead)
- [Risk 1]
- [Risk 2]

### 🏝️ Island (Our goal)
- [What we're aiming for]
```

### 2.4 Mad-Sad-Glad
```markdown
## Mad-Sad-Glad

### 😡 Mad (Frustrations)
- [Frustration 1]
- [Frustration 2]

### 😢 Sad (Disappointments)
- [Disappointment 1]
- [Disappointment 2]

### 😊 Glad (Positives)
- [Positive 1]
- [Positive 2]
```

---

## 📋 PHASE 3: ROOT CAUSE ANALYSIS

### 3.1 5 Whys for Key Issues
```markdown
## Root Cause: [Issue]

### Why 1
[First level cause]

### Why 2
[Second level cause]

### Why 3
[Third level cause]

### Why 4
[Fourth level cause]

### Why 5 (Root Cause)
[Root cause identified]

### Systemic Fix
[What process/system change prevents this]
```

### 3.2 Pattern Recognition
```markdown
## Patterns Identified

### Recurring Issues
| Issue | Times Occurred | Pattern |
|-------|----------------|---------|
| [Issue] | [Count] | [Pattern] |

### Successful Patterns
| Success | Contributing Factors |
|---------|---------------------|
| [Success] | [Factors] |
```

---

## 📋 PHASE 4: ACTION ITEMS

### 4.1 Action Item Template
```markdown
## Action Items

| # | Action | Owner | Due Date | Priority | Status |
|---|--------|-------|----------|----------|--------|
| 1 | [Specific action] | @name | [Date] | P1 | Open |
| 2 | [Specific action] | @name | [Date] | P2 | Open |

### SMART Criteria Check
Each action should be:
- [ ] Specific - Clear what needs to be done
- [ ] Measurable - Can we verify completion
- [ ] Achievable - Realistic to accomplish
- [ ] Relevant - Addresses identified issue
- [ ] Time-bound - Has a due date
```

### 4.2 Categorization
```markdown
## Action Categories

### Process Improvements
- [ ] [Action] - Owner: @name

### Technical Improvements
- [ ] [Action] - Owner: @name

### Communication Improvements
- [ ] [Action] - Owner: @name

### Tool/Automation
- [ ] [Action] - Owner: @name
```

---

## 📋 PHASE 5: FOLLOW-UP

### 5.1 Previous Action Review
```markdown
## Previous Retrospective Actions

| Action | Owner | Status | Outcome |
|--------|-------|--------|---------|
| [Action from last retro] | @name | Done | [Result] |
| [Action from last retro] | @name | In Progress | [Update] |
| [Action from last retro] | @name | Not Started | [Reason] |
```

### 5.2 Retrospective Metrics
```markdown
## Retrospective Health

### Action Item Completion
| Sprint | Actions Created | Completed | Rate |
|--------|-----------------|-----------|------|
| Sprint N-2 | 5 | 4 | 80% |
| Sprint N-1 | 3 | 2 | 67% |
| Sprint N | 4 | TBD | TBD |

### Team Satisfaction Trend
| Sprint | Avg Score (1-5) |
|--------|-----------------|
| Sprint N-2 | 3.5 |
| Sprint N-1 | 3.8 |
| Sprint N | 4.0 |
```

---

## ✅ RETROSPECTIVE CHECKLIST

```markdown
## Retrospective Checklist

### Preparation
- [ ] Data gathered
- [ ] Survey sent (if using)
- [ ] Room/call scheduled
- [ ] Facilitator assigned

### During
- [ ] Format selected
- [ ] Items collected
- [ ] Themes identified
- [ ] Root causes analyzed
- [ ] Actions agreed

### After
- [ ] Report written
- [ ] Actions assigned
- [ ] Actions tracked
- [ ] Progress reviewed
```

---

## 📚 OUTPUT ARTIFACTS

1. **RETROSPECTIVE.md** - Full retro documentation
2. **ACTION_ITEMS.md** - Tracked actions
3. **METRICS.md** - Team health metrics
