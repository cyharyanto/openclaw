# Test performance acceptance policy plan

## Summary

**Context:** The agent is supposed to improve slow tests or fix obvious failed baselines while preserving coverage.

**Problem:** The workflow compares before/after reports but does not fail when the patch is slower, neutral, or too small to justify the change.

**Impact:** The agent can commit a passing patch that does not improve test performance or that introduces a material regression in another test area.

**Recommendation:** Convert the comparison artifact into an acceptance gate with explicit regression and minimum-benefit policy.

## Evidence

- [Workflow compare step](https://github.com/cyharyanto/openclaw/blob/main/.github/workflows/test-performance-agent.yml#L193-L226)
- [Comparison data builder](https://github.com/cyharyanto/openclaw/blob/main/scripts/lib/test-group-report.mjs#L307-L344)

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Fail if total duration regresses or no measurable improvement appears. | Simple and aligned with the agent goal. | May be noisy when full-suite timing varies. |
| B | Use thresholded policy by total duration, changed files, and top regressions. | More stable against timing noise. | Requires choosing thresholds. |
| C | Require review for neutral/regressing patches but allow clearly positive patches. | Balances automation and judgment. | Needs a PR/approval flow. |

## Recommended Plan

1. Start with Option B using conservative thresholds that reject obvious regressions and no-benefit patches.
2. Store the policy decision in the comparison artifact and fail the workflow on rejection.
3. Revisit thresholds after several accepted/rejected runs.

## Acceptance Criteria

- [ ] The compare step produces a clear accept/reject decision.
- [ ] Material regressions fail before commit.
- [ ] Neutral or tiny gains do not update main without review.
