# Test Performance Agent performance acceptance plan

## Problem

The workflow creates a before/after grouped performance comparison, but no later step reads that artifact before publishing the patch. A generated edit can pass changed checks while making the suite slower.

## Recommended change

Define a small acceptance policy over the comparison artifact and fail publication when a patch does not meet it. The first version should be conservative: reject clear regressions in total wall time, newly slower top configs, or missing after-report data, while allowing no-op/clean-worktree outcomes.

## Acceptance checks

- The workflow fails before publication when the comparison shows a clear regression.
- The acceptance step prints the specific config or group that failed the policy.
- The policy tolerates normal timing noise through an explicit threshold rather than exact equality.
- The comparison artifact remains uploaded for human review.
