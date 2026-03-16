# Contributing — Team Workflow

## Branch Strategy

We use **trunk-based development** with short-lived feature branches.

```
main (always deployable — auto-deploys to GitHub Pages)
  ├── feat/meal-planner        ← Andrea's current work
  └── fix/timer-not-resetting  ← Partner's current work
```

### Rules

1. **Never push directly to `main`.** Always use a pull request.
2. **Keep branches short-lived** — a day or two, not weeks.
3. **One feature per branch.** Small, focused PRs are easier to review.

## Daily Workflow

### Starting new work

```bash
# Make sure you're on main and up to date
git checkout main
git pull

# Create a feature branch
git checkout -b feat/your-feature-name
```

### While working

```bash
# Run the full check locally before pushing
npm run check

# This runs: lint → test → build
# If it passes locally, it'll pass in CI
```

### Opening a PR

```bash
git add .
git commit -m "Add meal planner view"
git push -u origin feat/your-feature-name
```

Then open a Pull Request on GitHub. The **CI workflow** will automatically:
- ✅ Lint the code (catches unused vars, hook violations, etc.)
- ✅ Run all tests
- ✅ Verify the build succeeds

**The PR cannot be merged until CI passes.** (Set this up in branch protection rules — see below.)

### Reviewing

The other person reviews the PR. Keep it simple:
- Does it work? (Pull the branch and run `npm run dev`)
- Does the code make sense?
- Any obvious bugs?

Approve → Merge → Delete the branch.

### After merge

`main` auto-deploys to GitHub Pages via the deploy workflow. Done.

## Setting Up Branch Protection

Go to your repo → **Settings** → **Branches** → **Add branch ruleset**:

1. **Branch name pattern:** `main`
2. Check **"Require a pull request before merging"**
   - Required approvals: **1**
3. Check **"Require status checks to pass before merging"**
   - Click "Add checks" and select: **check** (this is the CI job name)
4. Check **"Block force pushes"**
5. Save

This means no one can push to `main` directly, and every PR must pass lint + tests + build AND get one approval before merging.

## Scripts Reference

| Command | What it does |
|---|---|
| `npm run dev` | Start local dev server with hot reload |
| `npm run lint` | Check code for errors |
| `npm run test` | Run all tests once |
| `npm run test:watch` | Run tests in watch mode (re-runs on save) |
| `npm run test:coverage` | Run tests with coverage report |
| `npm run build` | Production build |
| `npm run check` | Lint + test + build (run before pushing) |

## Branch Naming Convention

- `feat/description` — new features
- `fix/description` — bug fixes
- `chore/description` — tooling, deps, cleanup
- `docs/description` — documentation only
