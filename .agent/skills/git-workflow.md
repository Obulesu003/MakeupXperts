# 🔀 Git Workflow Skill

Comprehensive Git patterns for effective version control and collaboration.

---

## Branch Strategy (Git Flow)

```
main        ──●──────────────●──────────────●── (production releases)
              │              ↑              
develop     ──●──●──●──●──●──●──●──●──●──●──●── (integration)
                  │      ↑      │      ↑
feature/xyz ──────●──●──●      │      │
                               │      │
feature/abc ───────────────────●──●──●
```

### Branch Naming

| Type | Format | Example |
|------|--------|---------|
| Feature | `feature/short-description` | `feature/user-auth` |
| Bugfix | `fix/issue-description` | `fix/login-error` |
| Hotfix | `hotfix/critical-issue` | `hotfix/payment-crash` |
| Release | `release/version` | `release/1.2.0` |
| Chore | `chore/task-description` | `chore/update-deps` |

---

## Commit Messages

### Conventional Commits

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

| Type | Purpose |
|------|---------|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation |
| `style` | Formatting (no code change) |
| `refactor` | Code restructure |
| `test` | Adding tests |
| `chore` | Maintenance |
| `perf` | Performance |
| `ci` | CI/CD changes |
| `revert` | Revert commit |

### Examples

```bash
# Feature
feat(auth): add password reset functionality

Implements email-based password reset flow with secure tokens.
Tokens expire after 24 hours.

Closes #123

# Bug fix
fix(payments): prevent double charge on retry

Add idempotency key to prevent duplicate charges when
payment retry occurs due to network timeout.

Fixes #456

# Breaking change
feat(api)!: change user endpoint response format

BREAKING CHANGE: User endpoint now returns nested profile object.
Migration guide: https://docs.example.com/migration

# Simple commits
fix: correct typo in error message
docs: update API documentation
test: add unit tests for OrderService
chore: update dependencies
```

---

## Common Operations

### Daily Workflow

```bash
# Start new feature
git checkout develop
git pull origin develop
git checkout -b feature/my-feature

# Work on feature
git add .
git commit -m "feat: implement feature X"

# Keep up to date with develop
git fetch origin
git rebase origin/develop

# Push feature
git push -u origin feature/my-feature

# Create PR (via GitHub/GitLab)
```

### Stashing

```bash
# Save work temporarily
git stash
git stash save "work in progress on feature X"

# List stashes
git stash list

# Apply and remove
git stash pop

# Apply but keep
git stash apply stash@{0}

# Drop a stash
git stash drop stash@{0}

# Clear all stashes
git stash clear
```

### Undoing Changes

```bash
# Undo unstaged changes to file
git checkout -- file.txt
git restore file.txt  # Modern

# Unstage file
git reset HEAD file.txt
git restore --staged file.txt  # Modern

# Undo last commit (keep changes)
git reset --soft HEAD~1

# Undo last commit (discard changes)
git reset --hard HEAD~1

# Amend last commit
git commit --amend -m "new message"
git commit --amend --no-edit  # Keep message

# Revert a specific commit (creates new commit)
git revert abc123
```

### Rebasing

```bash
# Interactive rebase last 3 commits
git rebase -i HEAD~3

# Rebase onto develop
git rebase origin/develop

# Continue after resolving conflicts
git rebase --continue

# Abort rebase
git rebase --abort

# Squash commits in interactive rebase
pick abc1234 First commit
squash def5678 Second commit  # Will be merged with first
squash ghi9012 Third commit   # Will be merged with first
```

### Cherry Pick

```bash
# Apply specific commit to current branch
git cherry-pick abc123

# Cherry pick without committing
git cherry-pick abc123 --no-commit

# Cherry pick range
git cherry-pick abc123..def456
```

---

## Merge vs Rebase

### Merge

```bash
# Creates merge commit
git checkout develop
git merge feature/xyz

# Result:
#   ──●──●──●──M──  (develop with merge commit)
#         \  /
#          ●──●      (feature commits)
```

**Use when:** Preserving complete history, team branches

### Rebase

```bash
# Replays commits on top
git checkout feature/xyz
git rebase develop

# Result:
#   ──●──●──●──●──●──  (linear history)
```

**Use when:** Clean linear history, personal branches

---

## Conflict Resolution

### Process

```bash
# 1. Identify conflicted files
git status

# 2. Open and resolve conflicts
# Look for:
<<<<<<< HEAD
your changes
=======
their changes
>>>>>>> branch-name

# 3. Choose/merge changes, remove markers

# 4. Stage resolved files
git add resolved-file.txt

# 5. Continue operation
git rebase --continue
# or
git merge --continue
```

### Tips

```bash
# See what changed
git diff

# Use merge tool
git mergetool

# Abort if needed
git merge --abort
git rebase --abort
```

---

## Git Hooks

### Pre-commit Hook

```bash
#!/bin/sh
# .git/hooks/pre-commit

# Run linter
npm run lint
if [ $? -ne 0 ]; then
  echo "Lint failed, commit aborted"
  exit 1
fi

# Run tests
npm test
if [ $? -ne 0 ]; then
  echo "Tests failed, commit aborted"
  exit 1
fi
```

### Husky Setup

```json
// package.json
{
  "scripts": {
    "prepare": "husky install"
  },
  "lint-staged": {
    "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
    "*.{json,md}": ["prettier --write"]
  }
}
```

```bash
# .husky/pre-commit
#!/bin/sh
. "$(dirname "$0")/_/husky.sh"

npx lint-staged
```

---

## Pull Request Best Practices

### PR Template

```markdown
## Description
Brief description of changes.

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## How to Test
1. Step 1
2. Step 2

## Checklist
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] Self-review completed
- [ ] No console.logs left
```

### PR Size Guidelines

| Size | Lines Changed | Review Time |
|------|---------------|-------------|
| XS | 1-10 | 5 min |
| S | 11-50 | 15 min |
| M | 51-200 | 30 min |
| L | 201-500 | 1 hour |
| XL | 500+ | Split it! |

---

## Quick Reference

### Common Commands

```bash
# Status
git status
git log --oneline -10
git diff

# Branches
git branch -a                    # List all
git checkout -b new-branch       # Create & switch
git branch -d old-branch         # Delete local
git push origin --delete branch  # Delete remote

# Remote
git remote -v                    # List remotes
git fetch --all                  # Fetch all remotes
git pull --rebase               # Pull with rebase

# History
git log --oneline --graph       # Visual log
git blame file.txt              # Who changed what
git show commit-hash            # Show commit details

# Cleanup
git clean -fd                   # Remove untracked files
git gc                          # Garbage collection
```

### Aliases (add to ~/.gitconfig)

```ini
[alias]
  co = checkout
  br = branch
  ci = commit
  st = status
  lg = log --oneline --graph --all
  last = log -1 HEAD
  unstage = reset HEAD --
  undo = reset --soft HEAD~1
```
