# Docs Agent reviewed-base state

## Problem

The Docs Agent can skip an execution because another run happened recently, but that successful non-review run is still visible to later workflow-run queries. The next run can pick that skipped commit as `review_base_sha`, so the skipped commit is not included in the diff Codex reviews.

## Recommended direction

Track the last commit that Codex actually reviewed rather than inferring it from the latest workflow run head SHA.

A durable fix should do one of these:

1. Write a small marker after the Codex step and docs validation complete, then read that marker when choosing the next `review_base_sha`.
2. Query only runs with an explicit “agent ran” artifact or output, not every successful workflow run.
3. If no reviewed marker exists, fall back to the parent of current `origin/main` and accept the first run as a bootstrap review.

## Acceptance checks

- A cadence-skipped run does not advance the next review base.
- A failed Codex run does not advance the next review base.
- A successful no-change Codex review does advance the reviewed base.
- A stale push skip does not mark the unpushed patch as reviewed unless Codex already reviewed the current head.
