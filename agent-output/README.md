# Agent Output Directory

This folder contains structured outputs from agent workflow modes.

## Folder Structure

```
agent-output/
├── planning/       # Plans created by [MODE: PLANNER]
├── critiques/      # Reviews created by [MODE: CRITIC]
├── implementation/ # Implementation docs from [MODE: IMPLEMENTER]
├── qa/             # Test strategies and results from [MODE: QA]
├── security/       # Security audits from [MODE: SECURITY]
├── analysis/       # Research findings from [MODE: ANALYST]
└── closed/         # Completed/archived documents
```

## Document Lifecycle

1. **Active** → Document is being worked on
2. **Complete** → Work is done, awaiting closure
3. **Closed** → Moved to `closed/` subfolder

## Naming Convention

All documents follow: `NNN-feature-name-[type].md`

Example: `017-ratings-decay-plan.md`

## Workflow

```
[PLANNER] → [CRITIC] → [IMPLEMENTER] → [QA] → Complete
     ↓          ↓
[ANALYST] ← (if unknowns)
     ↓
[SECURITY] ← (if auth/payments)
```
