# Docs Agent repository gate alignment

## Problem

The Docs Agent workflow is registered for the `cyharyanto/openclaw` project, but the job condition only permits `openclaw/openclaw`. In this deployment the job skips before checkout, Codex, docs validation, or the commit path can run.

## Recommended fix

Choose one source of truth for where this agent is expected to run:

1. If the registered deployment is `cyharyanto/openclaw`, update the workflow gate to allow that repository and keep the existing trusted-main, actor, conclusion, branch, current-SHA, and cadence checks.
2. If the intended deployment is only `openclaw/openclaw`, update the system registration and project repository mapping so the review and runtime point at the same repository.

The first option is the shortest path when this project is meant to own the Docs Agent.

## Acceptance criteria

- A Docs Agent run in the registered repository reaches checkout when triggered manually or by a trusted successful CI run on `main`.
- Bot-loop prevention still blocks commits made by `github-actions[bot]`.
- The workflow still refuses untrusted workflow-run events before Codex receives write access.
- A regression check or workflow-sanity assertion covers the allowed repository value so future forks do not silently disable the agent again.

## Linked issue

Introspection issue I-18.
