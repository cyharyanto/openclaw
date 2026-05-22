# Test performance repository gate plan

## Summary

**Context:** The Test Performance Agent is registered for the linked openclaw repository and is expected to run from its GitHub Actions workflow after trusted CI or manual dispatch.

**Problem:** The workflow job is hard-coded to run only when the repository is openclaw/openclaw, while this project is reviewing cyharyanto/openclaw.

**Impact:** The job can be skipped before Codex starts, so maintainers may think the agent is available while no optimization run occurs in the reviewed repository.

**Recommendation:** Decide the intended deployment owner, then make the workflow gate and registered system agree.

## Evidence

- [Workflow owner gate](https://github.com/cyharyanto/openclaw/blob/main/.github/workflows/test-performance-agent.yml#L25-L33)
- [Workflow manual trigger](https://github.com/cyharyanto/openclaw/blob/main/.github/workflows/test-performance-agent.yml#L1-L8)

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Change the job condition to the registered repository owner. | Makes the reviewed system runnable where it is registered. | Only correct if cyharyanto/openclaw is the intended production repository. |
| B | Keep the owner gate and update the system registration/review target to the intended upstream repository. | Preserves the current safety gate if upstream is authoritative. | Requires project metadata and links to point at the real deployment target. |
| C | Move the owner allowlist into a repository variable. | Makes forks and upstream deployments explicit. | Slightly more configuration to maintain. |

## Recommended Plan

1. Confirm whether the Test Performance Agent should operate in cyharyanto/openclaw or openclaw/openclaw.
2. Apply Option A or B so the workflow condition and registered system point at the same owner/repo.
3. Run or inspect a workflow_dispatch attempt and confirm the job is no longer skipped by the owner gate.

## Acceptance Criteria

- [ ] The workflow gate and registered repository owner agree.
- [ ] Manual dispatch can enter the job in the intended repository.
- [ ] The linked issue is updated with the chosen deployment target.
