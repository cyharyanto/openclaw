# Docs Agent staged patch boundary plan

Linked Introspection issue: /issues/44

## Current failure mode

The patch guard validates untracked files and unstaged git diff output, but it does not inspect the staged index. If Codex stages a forbidden file and also leaves an allowed docs edit, git commit will include the forbidden staged change.

## Recommended plan

1. Before validation, either reset the index or inspect both git diff and git diff --cached.
2. Apply the add/delete and path allowlist checks to staged and unstaged changes.
3. Stage only approved docs paths after the guard passes.
4. Add a small shell-level regression fixture that stages a forbidden file and confirms the guard fails.

## Acceptance checks

- A staged package, workflow, code, or test change fails before docs validation or commit.
- Allowed modified docs, README, and CHANGELOG edits still pass.
- Added or deleted tracked files fail whether staged or unstaged.

