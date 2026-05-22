# Test performance fresh rebase validation plan

## Summary

**Context:** The workflow validates a Codex patch against a baseline built from the current main commit, then retries if the final push races with a newer main.

**Problem:** After rebasing onto the newer main, the workflow reruns only changed checks before retrying the push.

**Impact:** The rebased patch can be pushed even though the performance baseline, test counts, or affected slow files changed under it.

**Recommendation:** Treat main advancement as stale validation: either rerun the full validation bundle after rebase or abandon the patch for the next scheduled run.

## Evidence

- [Push retry and rebase path](https://github.com/cyharyanto/openclaw/blob/main/.github/workflows/test-performance-agent.yml#L246-L264)
- [Original validation bundle](https://github.com/cyharyanto/openclaw/blob/main/.github/workflows/test-performance-agent.yml#L193-L226)

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Abort on main advancement and let the next run rebuild from fresh main. | Safest and simple. | May drop otherwise valid work. |
| B | Rerun baseline, after report, comparison, test-count gate, and changed checks after rebase. | Preserves valid work with fresh evidence. | More CI time in race cases. |
| C | Rerun only when upstream changed test or source paths. | Saves time. | Requires reliable changed-surface classification. |

## Recommended Plan

1. Start with Option A or B; avoid partial validation after rebase.
2. If preserving work is important, implement Option B and publish fresh artifacts.
3. Make the workflow output state whether it abandoned or freshly revalidated a stale patch.

## Acceptance Criteria

- [ ] No rebased patch is pushed after only changed checks.
- [ ] Fresh performance and test-count evidence exists for any patch pushed after main advances.
- [ ] Stale patches exit cleanly without marking the run as a successful optimization.
