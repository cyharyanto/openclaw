# Plan Docs Agent docs subpath scope

## Summary

**Context:** The prompt limits the Docs Agent to minimal factual updates of existing documentation, and specifically forbids images, assets, and generated baselines.

**Problem:** The workflow guard allows every `docs/**` path, so generated baselines and assets fit the code allowlist even though the prompt says not to alter them.

**Impact:** A run can commit generated metadata or asset changes under a docs-only label, weakening trust in direct main pushes.

**Recommendation:** Replace the broad docs glob with an explicit maintained prose-docs allowlist and deliberate decisions for metadata subtrees.

## Evidence

- Source: `.github/workflows/docs-agent.yml`, `.github/codex/prompts/docs-agent.md`, or `scripts/docs-list.js` as described in the linked issue.
- Linked Introspection issue: /issues/42

## What I Found

This is a review-plan PR. It captures the current gap and the recommended implementation path so the fix can be made without re-running the full review.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Reject `docs/.generated/**` and `docs/assets/**` while keeping other docs paths allowed. | Smallest guard hardening. | Still leaves locale metadata scope implicit. |
| B | Switch to an explicit extension/path allowlist for Markdown/MDX prose docs plus README/CHANGELOG. | Best matches the agent contract. | Needs care for future docs structures. |
| C | Split metadata or asset repair into separate workflows. | Clear ownership boundaries. | More workflow surface if those repairs are needed. |

## Recommended Plan

1. Update the guard to reject generated baseline and asset paths.
2. Decide whether locale metadata belongs to this agent or a separate workflow and encode that decision.
3. Verify the guard against allowed prose docs and rejected generated/asset examples.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Recommended option is clear.
- [ ] Implementation addresses the issue recommendation.
- [ ] Verification is documented before this leaves draft.
