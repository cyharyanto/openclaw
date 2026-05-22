# Test performance skip guard plan

## Summary

**Context:** The prompt tells Codex not to skip, focus, weaken, or narrow tests while making performance repairs.

**Problem:** The workflow guard does not inspect the diff for forbidden skip/focus modifiers, and the total test-count comparison is skipped when the baseline already failed.

**Impact:** A failed-baseline repair can make CI greener or faster by disabling test coverage rather than fixing the underlying problem.

**Recommendation:** Add a deterministic diff-level guard for forbidden test modifiers and coverage-narrowing patterns before commit.

## Evidence

- [Prompt hard limits](https://github.com/cyharyanto/openclaw/blob/main/.github/codex/prompts/test-performance-agent.md#L13-L24)
- [Current patch guard](https://github.com/cyharyanto/openclaw/blob/main/.github/workflows/test-performance-agent.yml#L142-L180)
- [Failed-baseline count bypass](https://github.com/cyharyanto/openclaw/blob/main/.github/workflows/test-performance-agent.yml#L201-L222)

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add a shell or Node diff scan for test.skip, it.skip, describe.skip, test.only, it.only, and describe.only. | Small and direct. | Does not catch all semantic weakening. |
| B | Add a broader test-safety script that also flags removed assertions and narrowed cases. | Stronger coverage protection. | Higher false-positive risk. |
| C | Require PR review for all failed-baseline repairs. | Human judgment catches semantic weakening. | Slower, and still benefits from deterministic prechecks. |

## Recommended Plan

1. Implement Option A immediately in the workflow guard.
2. Keep the prompt prohibition, but treat it as guidance rather than enforcement.
3. Later expand to Option B only for patterns with low false-positive rates.

## Acceptance Criteria

- [ ] Diffs adding focused or skipped test modifiers fail before commit.
- [ ] The guard runs for both performance and failed-baseline repair paths.
- [ ] Failure output names the forbidden files and patterns.
