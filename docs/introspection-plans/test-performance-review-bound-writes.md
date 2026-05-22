# Test performance review-bound writes plan

## Summary

**Context:** The Test Performance Agent runs Codex automatically after trusted CI and can change production and test files within an allowed path set.

**Problem:** After local checks pass, the workflow commits the patch and pushes it directly to main.

**Impact:** A bad optimization can land without human review if it preserves syntax and passes the automated checks but weakens behavior or maintainability.

**Recommendation:** Replace direct main pushes with a reviewable branch and pull request, or require an explicit approval boundary before main is updated.

## Evidence

- [Codex full-auto configuration](https://github.com/cyharyanto/openclaw/blob/main/.github/workflows/test-performance-agent.yml#L130-L140)
- [Commit and push path](https://github.com/cyharyanto/openclaw/blob/main/.github/workflows/test-performance-agent.yml#L228-L253)

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Push agent changes to a named branch and open or update a draft PR. | Adds review without losing automation. | Needs branch naming, stale PR handling, and token permissions. |
| B | Keep direct push only for test-only patches and require PRs for source changes. | Reduces friction for low-risk edits. | Requires robust path and semantic classification. |
| C | Keep direct push but add environment approval before commit. | Minimal workflow restructuring. | Approval UX may be awkward for scheduled automation. |

## Recommended Plan

1. Start with Option A for all patches until the system has stronger acceptance gates.
2. Preserve existing baseline, patch, and validation artifacts on the PR for review.
3. Only consider direct test-only pushes later if deterministic coverage and performance policies are in place.

## Acceptance Criteria

- [ ] Agent patches no longer update main without a review or approval boundary.
- [ ] Reviewers can see the before/after performance artifacts.
- [ ] Stale branches are cleaned up or updated safely.
