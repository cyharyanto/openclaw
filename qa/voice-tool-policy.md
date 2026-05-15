# Voice tool policy plan

## Summary

**Context:** Voice calls delegate caller requests to the configured OpenClaw agent.

**Problem:** The standard voice response path only narrows tools when the selected agent has an explicit allowlist; otherwise admitted voice callers inherit the agent's broader tool surface.

**Impact:** A caller can drive mutation-capable tools when a deployment relies on a broad default agent.

**Recommendation:** Introduce an explicit voice-level tool policy with a conservative default and an opt-in path for broader authority.

## Evidence

Related issue: https://platform.introspection.dev/p/open-agent/issues/019e2dfc-e85f-704f-a1ec-a04a1b9e061e

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add `voice-call.config.tools.allow` and default it to a small read-only set | Clear voice boundary, matches realtime safe default | Existing deployments that expect broad tools must opt in |
| B | Require every voice route to select an agent with explicit `tools.allow` | Strong boundary with no new policy layer | More config burden and harder migration |
| C | Keep current behavior but warn when no allowlist exists | Lowest breakage | Does not enforce a safe boundary |

## Recommended Plan

1. Implement Option A, while preserving an explicit `owner` or `unrestricted` opt-in for deployments that need it.
2. Apply the voice-level policy before the embedded run in standard responses and document how it composes with agent allowlists.
3. Add config validation or startup warnings for unrestricted voice authority.
4. Add tests for default restriction, explicit allowlist, and opt-in broad authority.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Standard voice responses have a voice-specific default tool boundary.
- [ ] Broader tool authority requires explicit configuration.
