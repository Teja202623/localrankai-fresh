# Development Guide - LocalRankAI

This guide explains how to work with this project, make changes, and commit them properly.

## Git Commit Strategy

We follow a **detailed commit message format** to maintain clear history and understand what changed and why.

### Commit Message Format

Each commit should have:
1. **Type** - What kind of change (see types below)
2. **Scope** - What part of the project (backend, frontend, config, etc.)
3. **Subject** - Brief one-line description
4. **Body** - Detailed explanation (optional but recommended)

### Commit Types

- **feat**: New feature
- **fix**: Bug fix
- **refactor**: Code reorganization without changing behavior
- **perf**: Performance improvement
- **chore**: Build, config, or dependencies
- **docs**: Documentation only
- **test**: Tests only
- **style**: Code style (formatting, missing semicolons, etc.)

### Example Commits

Good ✅:
```
feat(backend): add CRM endpoints for prospect management

IMPLEMENTATION:
- POST /api/crm/prospects - create new prospect
- GET /api/crm/prospects - list all prospects
- GET /api/crm/prospects/:id - get single prospect
- PUT /api/crm/prospects/:id - update prospect
- DELETE /api/crm/prospects/:id - delete prospect

SCHEMA:
- Added Prospect model in Prisma schema
- Includes fields: name, email, phone, company, status
- Added timestamps for created/updated tracking

TESTS:
- All endpoints tested with sample data
- Validation working for required fields

This fixes prospect creation flow for CRM module.
```

Bad ❌:
```
update backend
```

## Committing Workflow

### For Small Changes (bug fixes, small features):

```bash
cd localrankai-fresh
git add <file>
git commit -m "type(scope): subject line

Detailed explanation of what changed and why."
```

### For Major Changes (new features, refactors):

```bash
# Stage your changes
git add .

# Commit with detailed message
git commit -m "feat(scope): feature name

DESCRIPTION:
- What the feature does
- Why it was added

FILES CHANGED:
- List major files modified

IMPLEMENTATION:
- Key implementation details

TESTING:
- What was tested
- How to verify it works"
```

## When to Commit

✅ **Good times to commit:**
- After completing a single feature
- After fixing a specific bug
- After refactoring a module (as one commit)
- After adding tests
- After updating documentation

❌ **Avoid committing:**
- Multiple unrelated changes in one commit
- Broken code (always test before committing)
- Uncommitted dependencies or node_modules

## Working on Features

### Step 1: Start a new feature
```bash
git pull origin main  # Get latest
git checkout -b feature/your-feature-name
```

### Step 2: Make changes
- Work on your feature
- Test it locally
- Verify `npm run dev` still works

### Step 3: Commit frequently
```bash
# Small checkpoint commits as you work
git commit -m "feat(backend): add X functionality"
git commit -m "feat(frontend): add UI for X"
git commit -m "test(backend): add tests for X"
```

### Step 4: Before merging to main
```bash
git log origin/main..HEAD  # See all your commits
git pull origin main       # Ensure we're up to date
```

## Useful Git Commands

```bash
# See all commits with their messages
git log --oneline

# See detailed history
git log --pretty=format:"%h %s" -n 10

# See what changed in a commit
git show COMMIT_HASH

# See changes since last commit
git diff

# See what will be committed
git diff --staged

# Undo last commit (keep changes)
git reset --soft HEAD~1

# See commit history for a file
git log -- filename
```

## Best Practices

1. **Commit frequently** - Many small commits are better than one huge commit
2. **Write clear messages** - Future you will thank present you
3. **Test before commit** - Don't commit broken code
4. **One concern per commit** - If you can't describe it in one sentence, it might be too much
5. **Use the body** - Explain *why* not just *what*

## Documentation in Code

When you make changes, also update:
- **README.md** - If it affects project setup or architecture
- **Code comments** - For complex logic
- **This file** - If you add new patterns or conventions

## Review Your Commits Before Pushing

```bash
# See all commits you're about to push
git log -n 5 --oneline

# See the diff for each commit
git log -p -n 1
```

## Common Scenarios

### Scenario: "I made a bunch of changes"
```bash
# Stage changes by file/feature
git add backend/src/services/crm.service.ts
git commit -m "feat(backend): implement CRM service"

git add frontend/src/pages/CRM.tsx
git commit -m "feat(frontend): add CRM page"
```

### Scenario: "I realized my commit message was wrong"
```bash
git commit --amend -m "correct message"
```

### Scenario: "I want to see what changed in the last commit"
```bash
git show HEAD
```

### Scenario: "I need to understand why a line exists"
```bash
git blame filename.ts  # Shows who changed each line and when
```

## Remember

**A good commit history is a gift to your future self.**

When you come back to this code in 3 months, clear commit messages will help you understand:
- Why a change was made
- What files it touched
- Whether it broke anything
- How to revert if needed

---

Last updated: 2025-11-16
