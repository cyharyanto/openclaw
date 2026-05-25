# Test Performance Agent repository gate plan

## Problem

The Test Performance Agent job is still gated to `openclaw/openclaw`, while the registered project repository is `cyharyanto/openclaw`. In this project, normal workflow runs skip before the agent can build the baseline report or inspect slow tests.

## Recommended change

Update the workflow gate so it matches the actual trusted deployment repository, or derive the allowed owner/repo from a single documented configuration value used by this repo. Keep the existing trusted-main, actor, conclusion, current-SHA, and cadence checks.

## Acceptance checks

- A lightweight workflow-policy test or checked script asserts the allowed repository value used by `.github/workflows/test-performance-agent.yml`.
- Manual dispatch remains available for maintainers on the intended default branch.
- Workflow-run execution remains limited to trusted successful main-branch CI runs.
