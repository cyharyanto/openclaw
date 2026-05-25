# Docs Agent committed patch boundary

## Problem

The Docs Agent guard checks untracked files and unstaged `git diff` output, but the final commit uses the staged index. If Codex stages a forbidden file before the guard runs, the guard can pass while the later commit still includes that forbidden staged change.

Linked Introspection issue: /issues/36

## Recommended change

Validate the exact committed state before docs validation and commit. The guard should inspect both unstaged and staged changes, and reject any staged or unstaged change outside the allowed docs paths.

Recommended checks:

- reject untracked files
- reject added, deleted, copied, or renamed tracked files in both `git diff` and `git diff --cached`
- reject any changed path outside `docs/**`, `README.md`, and `CHANGELOG.md` in both worktree and index
- optionally reset staged state before re-adding only allowed docs files for commit

## Acceptance checks

- A staged source-code modification fails before docs validation.
- A staged docs rename fails before docs validation.
- A normal unstaged edit to an existing allowed docs file still passes.
- The commit step cannot include a file that the guard did not inspect.
