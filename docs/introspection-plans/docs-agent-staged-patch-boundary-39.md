# Plan Docs Agent staged patch boundary

## Summary

**Context:** Codex runs with workspace-write shell access and the workflow commits allowed docs changes directly to main.

**Problem:** The guard checks `git diff` but not `git diff --cached`; a forbidden file staged by the model can ride along when an allowed docs edit triggers the final commit.

**Impact:** A docs update can accidentally include code or config changes outside the docs contract.

**Recommendation:** Validate both the index and worktree, then reset or normalize the index before staging the allowed docs paths for commit.

## Evidence

- Source: `.github/workflows/docs-agent.yml`, `.github/codex/prompts/docs-agent.md`, or `scripts/docs-list.js` as described in the linked issue.
- Linked Introspection issue: /issues/39

## What I Found

This is a review-plan PR. It captures the current gap and the recommended implementation path so the fix can be made without re-running the full review.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Check `git diff --cached --name-status` alongside unstaged diff. | Minimal patch; closes the direct bypass. | Still leaves index state management split across guard and commit. |
| B | Reset the index after validation and before `git add docs README.md CHANGELOG.md`. | Makes committed state deterministic. | Needs careful ordering to avoid hiding forbidden worktree changes. |

## Recommended Plan

1. Collect changed paths/statuses from both staged and unstaged diffs.
2. Reject forbidden paths and add/delete status in either location.
3. Before committing, reset the index and stage only explicitly allowed docs paths, then verify `git diff --cached --name-only` is in scope.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Recommended option is clear.
- [ ] Implementation addresses the issue recommendation.
- [ ] Verification is documented before this leaves draft.
