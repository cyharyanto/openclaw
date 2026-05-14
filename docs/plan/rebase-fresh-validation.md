# Plan fresh validation after rebase

## Summary

**Context:** The Test Performance Agent is expected to make small, coverage-preserving test performance updates after trusted CI.

**Problem:** If main advances during push, the final tree can differ from the tree used for the before/after performance comparison.

**Impact:** A stale performance update can be committed without refreshed evidence for the rebased result.

**Recommendation:** After a successful rebase, rerun the full performance acceptance sequence or skip the stale update rather than pushing with stale evidence.

## Evidence

- The pre-commit path runs after-report, comparison, test-count preservation, and changed checks.\n- On main advancement, the push loop rebases and reruns only pnpm check:changed before retrying the push.

Linked Introspection issue: https://platform.introspection.dev/p/open-claw/issues/019e253e-9ed2-7759-b9e0-67cfd6da9a82

## What I Found

The initial validation path runs full-suite performance checks, but the rebase retry path reruns only changed checks before pushing.

## Options

| Option | What changes | Pros | Cons |\n| ------ | ------------ | ---- | ---- |\n| A | Rerun full after-report, comparison, and test-count gate after rebase. | Strongest evidence. | Slower retry path. |\n| B | Skip the update whenever main advances after validation. | Simple and safe. | Drops potentially good patches. |\n| C | Recompute only affected performance lanes after rebase. | Faster than full suite. | More complex and easier to under-cover. |

## Recommended Plan

1. Pick the recommended option and update the workflow or helper script in the smallest safe slice.
2. Add or adjust repository checks so the new acceptance rule is enforced by code, not only by prompt text.
3. Exercise the changed path with a focused script or dry-run fixture and document the expected pass/fail behavior in this PR.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Recommended option is clear.
- [ ] The implementation path is bounded enough for an engineer to start without re-reading the full review.
