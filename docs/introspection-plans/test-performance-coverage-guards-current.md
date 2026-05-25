# Test Performance Agent coverage guard plan

## Problem

The prompt tells Codex not to skip, focus, delete, or weaken tests, but the workflow does not enforce skip/focus changes in code. When the baseline performance report is marked failed, the total test-count comparison exits successfully instead of comparing the useful before/after coverage surface.

## Recommended change

Add a deterministic diff guard for newly introduced `.skip`, `.only`, and equivalent focused-test patterns, then compare test counts for configs that have comparable before/after data even when the baseline has failures. Keep the after-agent full-suite run as the final pass/fail gate.

## Acceptance checks

- A generated patch that adds focused or skipped tests fails before publication.
- A failed-baseline repair cannot reduce comparable successful test counts without failing the workflow.
- The guard explains which file/config caused the rejection.
- Existing legitimate skipped/live-test declarations are not flagged unless the patch newly introduces them.
