# Plan performance acceptance policy

## Summary

**Context:** The Test Performance Agent is expected to make small, coverage-preserving test performance updates after trusted CI.

**Problem:** The commit decision does not require a material improvement or block significant regressions.

**Impact:** The agent can land a patch labeled as a test optimization even when it is neutral or materially slower.

**Recommendation:** Define a noise-aware acceptance policy and make the compare step fail or mark no-change when the policy is not met.

## Evidence

- The workflow runs an after report and comparison before commit.\n- The compare branch writes and prints the comparison artifact, then returns successfully without applying a threshold.\n- The commit step runs later when tests pass.

Linked Introspection issue: https://platform.introspection.dev/p/open-claw/issues/019e253e-976f-7542-86f3-93b6b054e979

## What I Found

The workflow records before/after performance, but the comparison script only writes and prints the result.

## Options

| Option | What changes | Pros | Cons |\n| ------ | ------------ | ---- | ---- |\n| A | Require minimum total or hotspot improvement with tolerance. | Directly aligns with objective. | Needs noise calibration. |\n| B | Block significant regressions and allow neutral patches only for failed-test repairs. | Lower false-negative risk. | Still allows some no-benefit performance edits. |\n| C | Emit no-op status when improvement is below threshold and skip commit. | Avoids churn. | Requires workflow output plumbing. |

## Recommended Plan

1. Pick the recommended option and update the workflow or helper script in the smallest safe slice.
2. Add or adjust repository checks so the new acceptance rule is enforced by code, not only by prompt text.
3. Exercise the changed path with a focused script or dry-run fixture and document the expected pass/fail behavior in this PR.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Recommended option is clear.
- [ ] The implementation path is bounded enough for an engineer to start without re-reading the full review.
