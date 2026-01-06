# Engineering Standards Skill

Reference this skill when reviewing code for quality and best practices.

## Core Principles

### SOLID

| Principle | Description | Violation Signs |
|-----------|-------------|-----------------|
| **S**ingle Responsibility | One class = one reason to change | Class does parsing AND saving AND emailing |
| **O**pen/Closed | Open for extension, closed for modification | Adding features requires editing existing classes |
| **L**iskov Substitution | Subtypes must be substitutable | Override throws unexpected exceptions |
| **I**nterface Segregation | Many specific interfaces > one general | Implementing unused methods |
| **D**ependency Inversion | Depend on abstractions | Direct instantiation of concrete classes |

### DRY (Don't Repeat Yourself)

**Violation Signs:**
- Same logic in multiple files
- Copy-paste code blocks
- Similar functions with slight variations

**Fix:** Extract to shared utility/module

### YAGNI (You Aren't Gonna Need It)

**Violation Signs:**
- Features "for the future"
- Unused parameters/methods
- Over-abstraction for imaginary use cases

**Fix:** Remove until actually needed

### KISS (Keep It Simple, Stupid)

**Violation Signs:**
- Clever one-liners that need explanation
- Deep nesting (>3 levels)
- Complex conditionals

**Fix:** Refactor for clarity over cleverness

## Code Quality Checklist

### Naming
- [ ] Variables describe their purpose
- [ ] Functions describe their action
- [ ] No abbreviations unless universal (id, url)
- [ ] Consistent naming conventions (camelCase/snake_case)

### Functions
- [ ] Single responsibility
- [ ] <20 lines preferred
- [ ] <5 parameters
- [ ] Pure where possible (no side effects)
- [ ] Early returns for guard clauses

### Error Handling
- [ ] Errors are caught and handled
- [ ] Error messages are helpful
- [ ] No swallowed exceptions
- [ ] Appropriate error types used

### Comments
- [ ] WHY, not WHAT
- [ ] No commented-out code
- [ ] No TODO without ticket reference

## Anti-Pattern Detection

| Anti-Pattern | Detection | Fix |
|--------------|-----------|-----|
| **God Object** | Class >500 lines, many responsibilities | Split into focused classes |
| **Spaghetti** | Unclear flow, goto-like behavior | Refactor with clear control flow |
| **Magic Numbers** | Hardcoded values without names | Extract to named constants |
| **Premature Optimization** | Complex caching/pooling without profiling | Simplify, measure, then optimize |
| **Copy-Paste** | Duplicate code blocks | Extract to shared function |
| **Feature Envy** | Method uses other class more than own | Move method to appropriate class |
