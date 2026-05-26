# Plan Docs Agent reviewed base fix

## Summary

**Context:** The workflow passes a base/head range to Codex so documentation updates cover changes since the previous Docs Agent review.

**Problem:** A cadence skip sets `run_agent=false` and exits successfully, but future base selection can still use that workflow run head as if Codex reviewed it.

**Impact:** Commits between the last real Docs Agent review and a skipped run can disappear from the next review window.

**Recommendation:** Record or derive reviewed bases only from runs that executed Codex and docs validation successfully.

## Evidence

- Source: `.github/workflows/docs-agent.yml`, `.github/codex/prompts/docs-agent.md`, or `scripts/docs-list.js` as described in the linked issue.
- Linked Introspection issue: /issues/40

## What I Found

This is a review-plan PR. It captures the current gap and the recommended implementation path so the fix can be made without re-running the full review.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Persist a small reviewed-base artifact/marker after validation succeeds. | Directly records the intended state. | Needs artifact/API lookup in the next run. |
| B | Encode a successful review signal in run metadata/output and filter for it. | Keeps state inside Actions. | GitHub run APIs may make output lookup more cumbersome. |
| C | Use last Docs Agent commit authored by the bot as the base. | Simple for runs that commit docs. | No-change reviews still need a marker. |

## Recommended Plan

1. Define the source of truth for “Codex reviewed this head”.
2. Update base selection to ignore internal cadence/superseded skips.
3. Keep the parent-commit fallback only when no reviewed marker exists and document the catch-up behavior.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Recommended option is clear.
- [ ] Implementation addresses the issue recommendation.
- [ ] Verification is documented before this leaves draft.
