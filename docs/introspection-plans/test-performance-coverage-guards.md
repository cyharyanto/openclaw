# Test Performance Agent coverage-preserving guard plan

## Problem

The prompt tells the agent not to skip, focus, delete, weaken, or narrow tests, but the workflow only enforces broad file-shape and path rules. When the baseline report is already failing, the total test-count comparison is skipped, so a failed-baseline repair can reduce the exercised test set and still pass the after-run gate.

## Recommended change

Add deterministic guards before commit for the highest-risk coverage weakening patterns:

1. Reject diffs that introduce or newly expose focused or skipped tests, including `test.skip`, `it.skip`, `describe.skip`, `test.only`, `it.only`, and `describe.only`.
2. Add a failed-baseline coverage policy. At minimum, require the after report's total test count to be no lower than the comparable baseline count when the baseline report has usable totals, and print a clear reason when the comparison is not possible.
3. Keep the current tracked-file, path, and added/deleted/renamed-file guards.
4. Surface the guard failure before any commit is created.

## Acceptance checks

- A diff that adds skipped or focused tests fails the workflow before commit.
- A failed-baseline repair with comparable totals cannot reduce total test count.
- A failed baseline with genuinely incomparable partial totals exits with a clear diagnostic rather than silently treating coverage preservation as proven.
- Existing safe no-change and passing-baseline paths continue to work.
