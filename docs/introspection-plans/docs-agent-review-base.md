# Docs Agent durable review base

## Problem

The Docs Agent hourly cadence gate can skip a workflow run by writing `run_agent=false` and exiting successfully. Later, the workflow chooses a previous workflow-run `head_sha` as the next review base while excluding only cancelled or skipped-conclusion runs. A successful cadence skip can therefore be treated as already reviewed even though Codex never inspected that diff.

## Recommended fix

Track the last commit range that actually reached the Codex docs step instead of inferring coverage from recent workflow runs.

A small implementation plan:

1. Emit an explicit marker only when the Codex step is going to run, such as a run output, artifact, commit status, or repository variable recording the reviewed head SHA.
2. Use that marker as `DOCS_AGENT_BASE_SHA` for the next automatic run.
3. Keep cadence skips cheap, but do not let them advance the durable reviewed base.
4. Fall back to `remote_main^` only when no reviewed marker exists or the marker is no longer in history.

## Acceptance criteria

- If commit B is skipped because commit A ran within the cadence window, the next real Docs Agent run for commit C reviews at least B..C, not only C.
- Superseded CI runs still skip safely when `origin/main` no longer matches the triggering workflow head.
- Manual dispatch behavior remains explicit and does not overwrite the automatic reviewed marker unless it actually runs Codex.
- The workflow-sanity check covers a skipped-success run between two actual runs.

## Linked issue

Introspection issue I-19.
