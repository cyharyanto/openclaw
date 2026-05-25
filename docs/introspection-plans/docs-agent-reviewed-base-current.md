# Docs Agent reviewed base

## Problem

The Docs Agent selects a future review base from successful workflow runs, but a workflow can finish successfully without Codex running when the cadence or superseded-main gate sets `run_agent=false`. A later run can then start after an unreviewed commit.

Linked Introspection issue: /issues/35

## Recommended change

Track the last head that Codex actually reviewed, not just the last successful workflow-run head. The workflow should only advance the review base after the Codex step and docs validation path have run for a head SHA.

One implementation path:

1. Write a small reviewed-head marker after Codex completes and the patch guard/docs check path has reached a terminal reviewed state.
2. Publish that marker as a durable workflow artifact or another repository-scoped state source available to the next run.
3. When selecting `DOCS_AGENT_BASE_SHA`, prefer the latest reviewed marker that is an ancestor of current `main`.
4. Fall back conservatively to `origin/main^` when no trusted marker exists.

## Acceptance checks

- A cadence skip does not become the next review base.
- A superseded-main skip does not become the next review base.
- A no-change Codex review can still advance the reviewed marker because the diff was inspected.
- If marker lookup fails, the workflow reviews a conservative diff instead of silently skipping commits.
