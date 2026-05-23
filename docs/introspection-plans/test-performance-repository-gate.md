# Test Performance Agent repository gate plan

## Problem

The Test Performance Agent job checks `github.repository == 'openclaw/openclaw'`, but the registered repository for this project is `cyharyanto/openclaw`. In the registered repository, that job-level condition skips the workflow before the agent can inspect or repair tests.

## Recommended change

Update the job-level repository condition in `.github/workflows/test-performance-agent.yml` to match the registered repository, or move the expected owner/repo into a single documented workflow variable if this repo is expected to move again.

## Acceptance checks

- The workflow condition permits `cyharyanto/openclaw`.
- The trusted `workflow_run` path still requires successful CI on current `main` from a non-bot push.
- Manual dispatch still checks out `main` and uses the same post-agent guards.
- The workflow syntax check passes through the normal workflow review path.
