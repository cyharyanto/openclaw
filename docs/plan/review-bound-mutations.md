# Plan review-bound test performance mutations

## Summary

**Context:** The Test Performance Agent is expected to make small, coverage-preserving test performance updates after trusted CI.

**Problem:** The current workflow can accept production-code edits generated for test-performance reasons and push them directly to the protected development line after automated checks.

**Impact:** A behavior-changing seam can bypass human review because tests verify only selected properties of the final diff.

**Recommendation:** Route production-code changes through a review branch or approval step; keep direct auto-commit only for tightly scoped test-only edits if maintainers want that path.

## Evidence

- Workflow permissions grant repository contents write.\n- The Codex step runs in full-auto workspace-write mode.\n- The patch guard allows source directories such as apps, extensions, packages, scripts, src, and ui.\n- The commit step pushes directly to main.

Linked Introspection issue: https://platform.introspection.dev/p/open-claw/issues/019e253e-887b-7730-9b4f-5d24f20b209d

## What I Found

The workflow combines contents-write permission, full-auto Codex, a broad source-path allowlist, and a direct push to main.

## Options

| Option | What changes | Pros | Cons |\n| ------ | ------------ | ---- | ---- |\n| A | Always push a branch and open a PR for agent patches. | Simple safety boundary; all changes get review. | More maintainer queue noise. |\n| B | Auto-commit only test-only changes; require PR/approval for source changes. | Preserves low-friction safe path. | Needs robust source-vs-test classification. |\n| C | Keep direct push but require manual environment approval before commit. | Minimal workflow restructuring. | Still couples review to a privileged CI job. |

## Recommended Plan

1. Pick the recommended option and update the workflow or helper script in the smallest safe slice.
2. Add or adjust repository checks so the new acceptance rule is enforced by code, not only by prompt text.
3. Exercise the changed path with a focused script or dry-run fixture and document the expected pass/fail behavior in this PR.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Recommended option is clear.
- [ ] The implementation path is bounded enough for an engineer to start without re-reading the full review.
