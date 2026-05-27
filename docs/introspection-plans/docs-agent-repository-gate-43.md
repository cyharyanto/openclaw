# Docs Agent repository gate plan

Linked Introspection issue: /issues/43

## Current failure mode

The registered system is for cyharyanto/openclaw, but the workflow job-level gate still requires github.repository to equal openclaw/openclaw. In the reviewed deployment, the job exits before checkout, Codex, validation, or commit.

## Recommended plan

1. Align the repository gate with the registered deployment, or remove the hard-coded owner/repo check and rely on the existing trusted workflow_run branch, actor, event, and conclusion gates.
2. Keep the bot-actor exclusion and main-branch workflow_run checks in place.
3. Add a lightweight workflow lint or script check that fails when the registered repository and workflow gate diverge again.

## Acceptance checks

- The job condition can evaluate true for cyharyanto/openclaw trusted main CI completions.
- Manual dispatch remains blocked for github-actions[bot].
- The trusted branch, event, actor, and conclusion constraints remain visible in the workflow.

