# Docs Agent reviewed base plan

Linked Introspection issue: /issues/45

## Current failure mode

A cadence gate can set run_agent=false and exit successfully. Later runs choose a previous workflow_run head_sha by status and conclusion without proving that Codex reviewed that SHA, so skipped runs can move the diff base forward.

## Recommended plan

1. Define an explicit reviewed marker that is written only after the Codex step and docs validation path runs.
2. Select the latest reviewed head from that marker instead of any successful workflow_run head.
3. Keep the fallback to the parent of current main only when no reviewed marker exists.
4. Print the selected base and marker source for reviewability.

## Acceptance checks

- A cadence skip cannot become the next review base.
- A successful run with no docs changes after Codex review can become the next base.
- Superseded CI skips and stale pushes still fail closed without advancing reviewed state.

