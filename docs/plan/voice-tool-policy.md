# Realtime voice consults should apply tool policy

## Summary

Realtime Talk has policy helpers for `safe-read-only`, `owner`, and `none`, but the browser and Gateway realtime paths always expose `openclaw_agent_consult` and delegate through normal chat without applying a voice-specific tool allowlist.

## Evidence

- `agent-consult-tool.ts` defines the policy enum and `resolveRealtimeVoiceAgentConsultToolsAllow`.
- `talk.client.create` and `talk.session.create` pass the consult tool directly into realtime sessions.
- `talk.client.toolCall` calls `chat.send` without a policy-derived `toolsAllow` constraint.

## Implementation summary

Thread the configured realtime consult policy through Talk config resolution, session creation, and tool-call delegation.

## Changes to make

- Extend Talk realtime config resolution to include `toolPolicy` with a safe default for browser/Gateway realtime surfaces.
- Use the policy to decide whether the consult tool is exposed to the realtime provider.
- When a consult is allowed, pass `toolsAllow` derived from `resolveRealtimeVoiceAgentConsultToolsAllow` into the delegated agent run.
- Preserve explicit owner behavior for trusted deployments while making read-only and disabled voice deployments enforceable in code.

## Verification

- Add handler tests for `safe-read-only`, `owner`, and `none` on browser and Gateway relay creation.
- Add a tool-call delegation test that verifies `chat.send` receives the expected `toolsAllow` value for each policy.

## Acceptance Criteria

- [ ] `none` does not expose or execute the consult tool.
- [ ] `safe-read-only` delegates with the read-only allowlist.
- [ ] `owner` preserves current full-tool behavior.
