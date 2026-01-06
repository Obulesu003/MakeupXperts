---
description: User acceptance testing mode. Validates business value delivery.
---

# ✅ UAT WORKFLOW

This workflow performs **User Acceptance Testing** to validate that delivered features meet business requirements and are ready for production release.

**Expected Duration:** 2-4 hours per feature
**Output:** UAT sign-off document with test results

---

## 🎯 ABSOLUTE RULES FOR UAT

1. **Business validation** - Not technical testing
2. **Real scenarios** - Use actual user workflows
3. **Production-like** - Test in staging environment
4. **Stakeholder involvement** - Business users test
5. **Acceptance criteria** - Clear pass/fail criteria
6. **Documented** - All tests recorded
7. **Blocking issues** - Must resolve before release
8. **Sign-off required** - Formal approval to deploy

---

## 👥 UAT PARTICIPANTS (8 ROLES)

### Business Stakeholders
1. **Product Owner** - Acceptance authority
2. **Business Analyst** - Requirements expert
3. **Subject Matter Expert** - Domain knowledge
4. **End User Representative** - Actual user perspective

### Support
5. **QA Lead** - Test facilitation
6. **Developer** - Issue resolution
7. **Support Rep** - Operational readiness
8. **Project Manager** - Coordination

---

## 📋 PHASE 1: UAT PLANNING

### 1.1 UAT Scope
```markdown
## UAT Scope

### Feature Under Test
**Feature**: [Feature name]
**Version**: [Build/version number]
**Environment**: [Staging URL]

### Acceptance Criteria
| ID | Criterion | Priority |
|----|-----------|----------|
| AC1 | [Criterion] | Must Have |
| AC2 | [Criterion] | Must Have |
| AC3 | [Criterion] | Should Have |

### Out of Scope
- [Not testing this]
- [Not testing that]

### Dependencies
- [ ] Test data prepared
- [ ] Environment deployed
- [ ] Access granted to testers
```

### 1.2 UAT Schedule
```markdown
## UAT Schedule

| Phase | Dates | Activities |
|-------|-------|------------|
| Preparation | [Dates] | Data setup, access |
| Execution | [Dates] | Test execution |
| Issue Resolution | [Dates] | Fix and retest |
| Sign-off | [Date] | Final approval |

### Participants
| Name | Role | Availability |
|------|------|--------------|
| [Name] | Product Owner | [Hours] |
| [Name] | SME | [Hours] |
```

---

## 📋 PHASE 2: TEST CASE CREATION

### 2.1 UAT Test Case Template
```markdown
## UAT Test Case: UAT-[ID]

### Overview
**Title**: [Descriptive title]
**Acceptance Criteria**: AC1, AC2
**Priority**: [Critical/High/Medium]
**Tester**: [Assigned tester]

### Business Scenario
As a [user role], I want to [action] so that [business value].

### Preconditions
- [User logged in as X]
- [Data exists for Y]

### Test Steps
| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to [page] | [Expected state] |
| 2 | Click [button] | [Expected response] |
| 3 | Enter [data] | [Expected behavior] |
| 4 | Verify [outcome] | [Expected result] |

### Test Data
| Field | Value |
|-------|-------|
| [Field] | [Test value] |

### Expected Outcome
[Clear description of success]

### Actual Result
- [ ] Pass
- [ ] Fail

### Notes
[Any observations]
```

### 2.2 UAT Test Suite
```markdown
## UAT Test Suite: [Feature]

### Critical Path Tests
| ID | Test Case | Status |
|----|-----------|--------|
| UAT-001 | [Test case name] | ⏳ Pending |
| UAT-002 | [Test case name] | ⏳ Pending |

### Secondary Tests
| ID | Test Case | Status |
|----|-----------|--------|
| UAT-003 | [Test case name] | ⏳ Pending |
| UAT-004 | [Test case name] | ⏳ Pending |

### Edge Cases
| ID | Test Case | Status |
|----|-----------|--------|
| UAT-005 | [Test case name] | ⏳ Pending |
```

---

## 📋 PHASE 3: TEST EXECUTION

### 3.1 Execution Tracking
```markdown
## UAT Execution Log

### Day 1 - [Date]
| Time | Test | Tester | Result | Notes |
|------|------|--------|--------|-------|
| 10:00 | UAT-001 | [Name] | ✅ Pass | - |
| 10:30 | UAT-002 | [Name] | ❌ Fail | Issue #1 |
| 11:00 | UAT-003 | [Name] | ✅ Pass | Minor UI issue |

### Day 2 - [Date]
| Time | Test | Tester | Result | Notes |
|------|------|--------|--------|-------|
| ... | ... | ... | ... | ... |
```

### 3.2 Issue Logging
```markdown
## UAT Issue: UAT-ISSUE-[ID]

### Summary
**Title**: [Short description]
**Severity**: [Blocker/Major/Minor/Cosmetic]
**Test Case**: UAT-[ID]
**Reported By**: [Name]
**Date**: [Date]

### Description
[Detailed description of the issue]

### Steps to Reproduce
1. [Step 1]
2. [Step 2]
3. [Step 3]

### Expected vs Actual
- **Expected**: [Expected behavior]
- **Actual**: [Actual behavior]

### Evidence
- Screenshot: [link]
- Video: [link]

### Business Impact
[Why this matters to the business]

### Status
- [ ] Open
- [ ] In Progress
- [ ] Fixed
- [ ] Verified
- [ ] Closed
```

---

## 📋 PHASE 4: ISSUE RESOLUTION

### 4.1 Issue Triage
```markdown
## Issue Triage

### Blocker Issues (Must fix before release)
| Issue | Description | Owner | ETA |
|-------|-------------|-------|-----|
| UAT-ISSUE-001 | [Description] | @dev | [Date] |

### Major Issues (Should fix before release)
| Issue | Description | Owner | ETA |
|-------|-------------|-------|-----|
| UAT-ISSUE-002 | [Description] | @dev | [Date] |

### Minor Issues (Can fix post-release)
| Issue | Description | Decision |
|-------|-------------|----------|
| UAT-ISSUE-003 | [Description] | Defer to v1.1 |

### Cosmetic Issues (Backlog)
| Issue | Description |
|-------|-------------|
| UAT-ISSUE-004 | [Description] |
```

### 4.2 Retest Protocol
```markdown
## Retest Checklist

### For Each Fixed Issue
- [ ] Fix deployed to staging
- [ ] Original test case re-executed
- [ ] Issue verified as resolved
- [ ] No regression in related areas
- [ ] Documentation updated

### Retest Results
| Issue | Fix Version | Retested By | Result |
|-------|-------------|-------------|--------|
| UAT-ISSUE-001 | v1.0.1 | [Name] | ✅ Pass |
```

---

## 📋 PHASE 5: SIGN-OFF

### 5.1 UAT Summary Report
```markdown
## UAT Summary Report

### Overview
**Feature**: [Feature name]
**Test Period**: [Start] to [End]
**Environment**: [Staging URL]

### Test Results
| Category | Total | Passed | Failed | Blocked |
|----------|-------|--------|--------|---------|
| Critical | 5 | 5 | 0 | 0 |
| High | 8 | 7 | 1 | 0 |
| Medium | 10 | 9 | 1 | 0 |
| **Total** | **23** | **21** | **2** | **0** |

### Issue Summary
| Severity | Found | Fixed | Open | Deferred |
|----------|-------|-------|------|----------|
| Blocker | 1 | 1 | 0 | 0 |
| Major | 2 | 2 | 0 | 0 |
| Minor | 3 | 1 | 0 | 2 |

### Acceptance Criteria Status
| ID | Criterion | Status |
|----|-----------|--------|
| AC1 | [Criterion] | ✅ Met |
| AC2 | [Criterion] | ✅ Met |
| AC3 | [Criterion] | ⚠️ Partially Met |
```

### 5.2 Sign-Off Form
```markdown
## UAT Sign-Off

### Feature Information
- **Feature**: [Feature name]
- **Version**: [Version]
- **Release Date**: [Planned date]

### Acceptance Decision
- [x] **APPROVED** - Ready for production release
- [ ] **APPROVED WITH CONDITIONS** - Approved with noted limitations
- [ ] **NOT APPROVED** - Requires additional work

### Conditions/Limitations (if applicable)
- [Condition 1]
- [Condition 2]

### Open Items for Future Release
- [Item 1] - Planned for v1.1
- [Item 2] - Backlog

### Approvals
| Role | Name | Signature | Date |
|------|------|-----------|------|
| Product Owner | [Name] | _________ | [Date] |
| Business Stakeholder | [Name] | _________ | [Date] |
| QA Lead | [Name] | _________ | [Date] |

### Release Authorization
By signing above, we confirm that:
- All critical and major issues are resolved
- The feature meets the agreed acceptance criteria
- The feature is ready for production deployment
```

---

## 📋 PHASE 6: POST-UAT

### 6.1 Lessons Learned
```markdown
## UAT Lessons Learned

### What Went Well
- [Positive 1]
- [Positive 2]

### What Could Improve
- [Improvement 1]
- [Improvement 2]

### Action Items
| Action | Owner | Due Date |
|--------|-------|----------|
| [Action] | @name | [Date] |
```

### 6.2 Production Readiness
```markdown
## Production Readiness Checklist

### Pre-Deployment
- [ ] UAT signed off
- [ ] Documentation updated
- [ ] Training completed (if needed)
- [ ] Support team briefed
- [ ] Rollback plan ready

### Deployment
- [ ] Change request approved
- [ ] Deployment window scheduled
- [ ] Stakeholders notified

### Post-Deployment
- [ ] Smoke tests passed
- [ ] Monitoring in place
- [ ] User communication sent
```

---

## ✅ UAT CHECKLIST

```markdown
## UAT Checklist: [Feature]

### Planning
- [ ] Scope defined
- [ ] Acceptance criteria documented
- [ ] Test cases written
- [ ] Schedule agreed
- [ ] Testers assigned

### Execution
- [ ] Environment ready
- [ ] Test data prepared
- [ ] Tests executed
- [ ] Issues logged

### Resolution
- [ ] Issues triaged
- [ ] Blockers fixed
- [ ] Retests passed

### Sign-off
- [ ] Summary report created
- [ ] Sign-off obtained
- [ ] Release authorized
```

---

## 📚 OUTPUT ARTIFACTS

1. **UAT_PLAN.md** - Test scope and schedule
2. **TEST_CASES/** - Individual test cases
3. **ISSUES/** - Issue documentation
4. **UAT_REPORT.md** - Summary and sign-off
