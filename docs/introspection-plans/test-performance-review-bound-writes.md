# Test Performance Agent review-bound writes plan

## Problem

The Test Performance Agent currently commits generated diffs and pushes them directly to `main` after its checks pass. That couples automated patch generation with merge authority, so reviewers only see the result after it has already landed.

## Recommended change

Change the publication step from direct `main` push to a branch-backed draft pull request. The workflow should keep the existing baseline, after, comparison, and changed-check artifacts, then publish the proposed diff plus artifact links for review.

A practical sequence:

1. Create or update a stable branch for the current run, such as `test-performance-agent/<run-id>` or a daily branch.
2. Push the generated commit to that branch instead of `main`.
3. Open a draft PR or update the existing run PR with the comparison summary and artifact link.
4. Leave merge to the normal review path.
5. Keep the no-change path clean and non-noisy.

## Acceptance checks

- The workflow no longer pushes generated diffs to `main`.
- A successful generated change produces a branch or draft PR with the same validation artifacts.
- Failed or no-change runs do not create empty PRs.
- If `main` advances, the workflow either updates the PR branch after fresh validation or leaves a clear stale status for review.
