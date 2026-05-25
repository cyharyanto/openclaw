# Docs Agent repository gate

## Problem

The Docs Agent workflow is registered for `cyharyanto/openclaw`, but the job-level gate still requires `openclaw/openclaw`. In the registered repository, automatic and manual runs skip before checkout, Codex, docs validation, or commit.

Linked Introspection issue: /issues/34

## Recommended change

Update the repository identity check to match the registered repository, or replace the hard-coded owner/name check with a centrally documented expected repository value. Keep the existing trusted-event protections:

- non-bot actor check
- successful CI conclusion
- push event on `main`
- current-main and cadence gates before using the write token

## Acceptance checks

- A workflow run in `cyharyanto/openclaw` can reach checkout when the other trusted-event conditions pass.
- A workflow run from a bot-triggered event still skips.
- The workflow still refuses unsuccessful, non-main, or superseded CI events.
- Manual dispatch in the registered repository reaches the same setup and key checks as an automatic run.
