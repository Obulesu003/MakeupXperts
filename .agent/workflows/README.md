# Agent Workflows — Comprehensive Edition

This folder contains **production-grade** workflow definitions combining:
- ✅ **Full depth** from original VS Code Agents (300-400 lines each)
- ✅ **Turbo automation** (`// turbo` and `// turbo-all` annotations)
- ✅ **Zero manual intervention** where possible

---

## 🤖 All 12 Workflow Modes

| Mode | Activation | Lines | Key Features |
|------|------------|-------|--------------|
| **Planner** | `[MODE: PLANNER]` | ~350 | Value statements, OPEN QUESTION gates, scope guidelines |
| **Implementer** | `[MODE: IMPLEMENTER]` | ~400 | TDD Gate (mandatory), compliance table, Iron Laws |
| **Critic** | `[MODE: CRITIC]` | ~350 | Hotfix risk analysis, constraint validation |
| **QA** | `[MODE: QA]` | ~400 | TDD audit, coverage requirements, two-phase process |
| **Security** | `[MODE: SECURITY]` | ~400 | 5-phase framework, OWASP Top 10, STRIDE |
| **Analyst** | `[MODE: ANALYST]` | ~350 | Evidence-based, confidence levels, POC guidelines |
| **Architect** | `[MODE: ARCHITECT]` | ~350 | ADR templates, anti-pattern detection |
| **Roadmap** | `[MODE: ROADMAP]` | ~300 | Epic management, priority framework |
| **UAT** | `[MODE: UAT]` | ~350 | Value validation, user journey testing |
| **DevOps** | `[MODE: DEVOPS]` | ~350 | Two-stage release, semantic versioning |
| **Retro** | `[MODE: RETRO]` | ~350 | 4 L's framework, action items |
| **PI** | `[MODE: PI]` | ~300 | Pattern recognition, continuous improvement |

---

## 🔀 Workflow Pipeline

```
ROADMAP → PLANNER → CRITIC → IMPLEMENTER → QA → UAT → DEVOPS → RETRO → PI
              ↓         ↓          ↓         ↓
          ANALYST   ARCHITECT   SECURITY (when needed)
```

---

## 🚀 Turbo Mode

All workflows include `// turbo` and `// turbo-all` annotations:

```markdown
// turbo-all  ← ALL commands in section auto-run

// turbo      ← This specific command auto-runs
npm run test -- --run
```

---

## 📚 Skills

Reusable modules in `../skills/`:
- `engineering-standards.md` — SOLID, DRY, YAGNI, KISS
- `testing-patterns.md` — TDD workflow, test pyramid
- `security-patterns.md` — OWASP Top 10
- `architecture-patterns.md` — ADR templates
- `code-review-checklist.md` — Review criteria
- `document-lifecycle.md` — ID management

---

## 🎯 Quick Start

### 1. Plan a Feature
```
[MODE: PLANNER] As a customer, I want to filter artists by availability
```

### 2. Review the Plan
```
[MODE: CRITIC] Review plan 001-availability-filter
```

### 3. Implement with TDD
```
[MODE: IMPLEMENTER] Execute plan 001-availability-filter
```

### 4. Verify Quality
```
[MODE: QA] Verify implementation of plan 001
```

### 5. Validate Value
```
[MODE: UAT] Validate plan 001 delivers value
```

### 6. Release
```
[MODE: DEVOPS] Prepare release v1.4.0
```

### 7. Learn & Improve
```
[MODE: RETRO] Retrospective for release v1.4.0
[MODE: PI] Implement improvements from retrospective
```

---

## 📖 Documentation

Each workflow includes:
- Purpose and responsibilities
- Critical constraints (what to never do)
- Automated commands with turbo annotations
- Document templates
- Agent workflow diagrams
- Example prompts
