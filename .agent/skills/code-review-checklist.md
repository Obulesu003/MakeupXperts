# Code Review Checklist Skill

Reference this skill when reviewing code changes.

## Pre-Review Context

Before reviewing, understand:
- [ ] What is the plan/ticket for this change?
- [ ] What value does this deliver?
- [ ] What are the acceptance criteria?

## Code Review Checklist

### 1. Correctness
- [ ] Does the code do what it's supposed to do?
- [ ] Are edge cases handled?
- [ ] Are error cases handled?
- [ ] Is the logic correct?

### 2. Security
- [ ] No hardcoded secrets/credentials
- [ ] Input validation present
- [ ] SQL/XSS injection prevented
- [ ] Authorization checks in place
- [ ] Sensitive data not logged

### 3. Performance
- [ ] No N+1 queries
- [ ] No unnecessary re-renders (React)
- [ ] Appropriate caching
- [ ] Database indexes used where needed
- [ ] No memory leaks

### 4. Maintainability
- [ ] Code is readable
- [ ] Functions are focused (single responsibility)
- [ ] No excessive complexity
- [ ] Appropriate abstraction level
- [ ] No dead code

### 5. Tests
- [ ] New code has tests
- [ ] Tests cover happy path
- [ ] Tests cover edge cases
- [ ] Tests cover error cases
- [ ] No flaky tests introduced

### 6. Documentation
- [ ] Complex logic is commented (WHY)
- [ ] API changes documented
- [ ] README updated if needed
- [ ] Breaking changes noted

### 7. Style & Conventions
- [ ] Consistent with codebase style
- [ ] No linter warnings
- [ ] Proper naming conventions
- [ ] No magic numbers

## Review Feedback Format

### Blocking (Must Fix)
```
🛑 **BLOCKING**: [Description]
Location: `file.ts:42`
Issue: [What's wrong]
Fix: [How to fix]
```

### Suggestion (Should Consider)
```
💡 **SUGGESTION**: [Description]
Location: `file.ts:42`
Reason: [Why this would be better]
```

### Nitpick (Optional)
```
📝 **NITPICK**: [Description]
Location: `file.ts:42`
Note: [Minor improvement]
```

### Praise (Positive)
```
👍 **GOOD**: [Description]
Location: `file.ts:42`
Note: [Why this is good]
```

## Common Issues Checklist

### API Routes
- [ ] Authentication check
- [ ] Authorization check
- [ ] Input validation (Zod)
- [ ] Rate limiting
- [ ] Error responses with appropriate status codes

### React Components
- [ ] No inline functions in render (performance)
- [ ] Keys on list items
- [ ] Loading states handled
- [ ] Error states handled
- [ ] Accessibility (alt, roles, labels)

### Database Operations
- [ ] Transactions for multi-step operations
- [ ] Proper error handling
- [ ] No raw SQL with user input
- [ ] Indexes for filtered/sorted columns

## Review Verdict

| Verdict | Meaning |
|---------|---------|
| ✅ **Approved** | Ready to merge |
| 🔄 **Request Changes** | Must address issues |
| 💬 **Comment** | Questions/suggestions, can merge |
