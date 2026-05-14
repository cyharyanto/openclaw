# Plan deterministic skip coverage guard

## Summary

**Context:** The Test Performance Agent is expected to make small, coverage-preserving test performance updates after trusted CI.

**Problem:** Failed-baseline repairs can be committed without a code-enforced diff guard against newly introduced skipped tests or similar coverage weakening.

**Impact:** A failing behavior can be hidden instead of fixed while the workflow reports a successful repair.

**Recommendation:** Add a deterministic guard that rejects newly introduced skipped tests or other coverage-weakening patterns before commit, including failed-baseline paths.

## Evidence

- The prompt forbids deleting, skipping, weakening, or narrowing tests.\n- The workflow skips total test-count comparison when the baseline failed.\n- No workflow/check script guard was found that rejects newly introduced skipped tests before commit.

Linked Introspection issue: https://platform.introspection.dev/p/open-claw/issues/019e253e-8e43-7124-bc4a-d740a06cc112

## What I Found

The workflow relies on prompt instructions for no-skip and coverage-preservation rules, and skips the coarse test-count comparison when the baseline already failed.

## Options

| Option | What changes | Pros | Cons |\n| ------ | ------------ | ---- | ---- |\n| A | Add a shell or Node diff guard for new skip/weakening patterns. | Fast and direct. | Pattern list needs maintenance. |\n| B | Extend an existing changed-check script with a test-coverage weakening lane. | Reuses CI infrastructure. | Broader code path to modify. |\n| C | Allow skip only with explicit maintainer-owned allowlist markers. | Supports legitimate skips. | More policy decisions upfront. |

## Recommended Plan

1. Pick the recommended option and update the workflow or helper script in the smallest safe slice.
2. Add or adjust repository checks so the new acceptance rule is enforced by code, not only by prompt text.
3. Exercise the changed path with a focused script or dry-run fixture and document the expected pass/fail behavior in this PR.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Recommended option is clear.
- [ ] The implementation path is bounded enough for an engineer to start without re-reading the full review.
