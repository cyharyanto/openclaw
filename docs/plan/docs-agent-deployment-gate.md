# Docs Agent deployment gate alignment

## Summary

**Context:** The Docs Agent is the GitHub Actions Codex workflow that reviews trusted main-branch changes, edits existing docs when needed, runs docs checks, and commits focused documentation updates.

**Problem:** The registered/reviewed repository is `cyharyanto/openclaw`, but the workflow job only runs when the GitHub repository context is `openclaw/openclaw`.

**Impact:** In this deployment, the job skips before checkout, Codex, validation, or commit can run, so maintainers can think docs drift is covered when the agent has no valid run path.

**Recommendation:** Decide whether the production Docs Agent should run in `cyharyanto/openclaw` or only in `openclaw/openclaw`, then make the workflow gate and Introspection system registration agree.

## Evidence

- [Workflow job gate](https://github.com/cyharyanto/openclaw/blob/main/.github/workflows/docs-agent.yml#L22-L33) requires `github.repository == 'openclaw/openclaw'`.
- The Introspection project and repository remote for this review point to `cyharyanto/openclaw`.
- GitHub Actions repository identity is the owner/repository name, so the current gate is false for the reviewed repository.
- Related Introspection issue: https://platform.introspection.dev/p/open-claw/issues/019e2540-91d3-7570-ba60-b759d781e538

## What I Found

The workflow has meaningful safeguards after it starts: a trusted main-branch trigger, Codex constrained by a docs-only prompt, an existing-files-only patch guard, `pnpm check:docs`, and a stale-main push check. Those safeguards are currently unreachable in the registered repository because the job-level `if` condition rejects the repository before the first step.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Change the workflow gate to the registered production repository. | Restores a runnable Docs Agent path in the current Introspection project. | Wrong if `cyharyanto/openclaw` is only a mirror/fork and automation should never push there. |
| B | Keep the upstream-only gate and update the Introspection system/repository registration to the upstream deployment. | Preserves the current safety intent if upstream-only execution is deliberate. | Leaves this repository without the registered Docs Agent and requires project metadata correction. |
| C | Parameterize the allowed repository through a repository variable or explicit allowlist. | Makes migrations/forks auditable without editing the workflow logic each time. | Slightly more configuration surface; still needs a single source of truth. |

## Recommended Plan

1. Confirm the intended production repository for Docs Agent writes.
2. Apply Option A if the agent should run here, or Option B if this project is pointed at the wrong repo.
3. If repository migrations or mirrors are expected, prefer Option C with a small allowlist and a clear default-deny failure message.
4. Verify with a manual dispatch or a dry-run workflow condition check that exactly one intended repository has a valid run path.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] The workflow gate and registered deployment agree on the same owner/repo.
- [ ] A maintainer can tell whether this repository should run or intentionally skip Docs Agent.
- [ ] A manual dispatch or equivalent condition check proves the intended repository reaches the checkout step.
