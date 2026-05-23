# Docs Agent repository gate alignment

## Problem

The Docs Agent workflow is registered for `cyharyanto/openclaw`, but the job-level repository gate only allows `openclaw/openclaw`. In the registered repository, both workflow-run and manual-dispatch executions skip before checkout, Codex, validation, or commit can run.

## Recommended change

Update the job-level repository check in `.github/workflows/docs-agent.yml` to allow the registered deployment repository while keeping the existing actor, event, branch, conclusion, and cadence checks intact.

Suggested patch:

```diff
-      github.repository == 'openclaw/openclaw' &&
+      github.repository == 'cyharyanto/openclaw' &&
```

If the deployment is intentionally moving to `openclaw/openclaw`, update the Introspection system registration and repository metadata instead of changing the workflow gate.

## Acceptance checks

- A manual dispatch in the registered repository reaches checkout when secrets are configured.
- Workflow-run executions still require successful non-bot pushes to `main`.
- The docs-only patch guard and docs validation remain unchanged.
