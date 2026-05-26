# Plan Docs Agent repository gate fix

## Summary

**Context:** The Docs Agent is supposed to run after trusted main-branch CI and on manual dispatch for the registered `cyharyanto/openclaw` deployment.

**Problem:** The job-level condition still requires `github.repository == 'openclaw/openclaw'`, so the reviewed deployment skips before checkout, Codex, validation, or commit.

**Impact:** Documentation maintenance remains manual in this deployment even though the workflow exists.

**Recommendation:** Replace the hard-coded owner/repo check with an explicit allowlist that includes the registered deployment, while preserving the actor, branch, conclusion, and bot-loop checks.

## Evidence

- Source: `.github/workflows/docs-agent.yml`, `.github/codex/prompts/docs-agent.md`, or `scripts/docs-list.js` as described in the linked issue.
- Linked Introspection issue: /issues/38

## What I Found

This is a review-plan PR. It captures the current gap and the recommended implementation path so the fix can be made without re-running the full review.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Allow `cyharyanto/openclaw` in the job-level gate. | Smallest change; restores the reviewed deployment. | Still requires future forks to update the literal. |
| B | Move allowed repositories into a workflow env/variable. | Makes deployment intent easier to audit. | Slightly more configuration surface. |

## Recommended Plan

1. Update the repository gate to include or configure the registered repository.
2. Keep the existing trusted main, successful CI, non-bot, and manual-dispatch behavior.
3. Add a workflow sanity check or focused shell assertion that fails if the gate drifts from the registered deployment.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Recommended option is clear.
- [ ] Implementation addresses the issue recommendation.
- [ ] Verification is documented before this leaves draft.
