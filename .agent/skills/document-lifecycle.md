# Document Lifecycle Skill

Reference this skill when managing agent output documents.

## Document ID System

### Creating New Documents
1. Read `agent-output/.next-id` (create with value `1` if missing)
2. Use that value as your document ID
3. Increment and save: `echo $((ID + 1)) > agent-output/.next-id`

### ID Inheritance
When a document is derived from another:
- Copy ID, Origin, UUID from source
- Do NOT increment `.next-id`

Examples:
- Plan from Analysis → Inherits ID
- Critique from Plan → Inherits ID
- Implementation from Plan → Inherits ID

## Document Header

Every document MUST have this header:

```yaml
---
ID: 017
Origin: 017
UUID: a3f7c2b1
Status: Active
---
```

## Status Values

| Status | Meaning |
|--------|---------|
| `Active` | Currently being worked on |
| `Draft` | In progress, not complete |
| `Awaiting Implementation` | Plan ready for implementer |
| `In Progress` | Implementation started |
| `QA Complete` | Tests passed |
| `Committed` | Changes committed |
| `Released` | Deployed to production |
| `Abandoned` | Work stopped, not completed |
| `Deferred` | Postponed for later |
| `Superseded` | Replaced by another document |

## Folder Structure

```
agent-output/
├── .next-id           # Counter file
├── planning/          # Active plans
│   └── closed/        # Completed plans
├── critiques/         # Active critiques
│   └── closed/        # Resolved critiques
├── implementation/    # Active implementations
│   └── closed/        # Completed implementations
├── qa/                # Active QA reports
│   └── closed/        # Completed QA
├── security/          # Active audits
│   └── closed/        # Completed audits
├── analysis/          # Active research
│   └── closed/        # Completed analysis
└── closed/            # Archive
```

## Naming Convention

`NNN-feature-name-[type].md`

| Type | Suffix |
|------|--------|
| Plan | (none) or `-plan` |
| Critique | `-critique` |
| Implementation | `-implementation` |
| QA | `-qa` |
| Security | `-security-audit` |
| Analysis | `-analysis` |

## Lifecycle Flow

```
┌─────────────────────────────────────────────────────────────┐
│ Analysis → Plan → Critique → Implementation → QA → Released │
│   017        017      017          017        017    017    │
│                                                             │
│ (All documents share same ID = 017)                         │
└─────────────────────────────────────────────────────────────┘
```

## Self-Check on Session Start

Before starting work, each agent should:
1. Scan their output folder for terminal status docs
2. Move completed docs to `closed/` subfolder
3. Update `.next-id` if needed

## Closure Rules

### Who Closes What

| Owner | Closes |
|-------|--------|
| Planner | Analysis docs (when incorporated into plan) |
| Critic | Critique docs (when findings resolved) |
| DevOps | Plan, Implementation, QA docs (after commit) |
| Security | Security docs (after remediation verified) |

### Closure Steps
1. Update Status to terminal value
2. Add changelog entry
3. Move to `closed/` subfolder
