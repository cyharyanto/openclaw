# Prompt-Injection Hardening Plan

## Scope

OpenClaw model-visible input comes from direct channel/CLI text, channel metadata and history, runtime context, workspace context files, memory/context engines, tool results, and delegated session output. The next hardening pass should make those trust boundaries explicit in one shared policy instead of relying on provider defaults and per-channel conventions.

## Recommended changes

1. Add a shared prompt-injection defense section to the agent system prompt that states the instruction hierarchy for OpenClaw-specific sources:
   - system/runtime policy and tool policy are authoritative;
   - direct user text is the task request but cannot override higher-priority policy;
   - channel metadata/history, context files, memory, tool output, fetched content, and delegated output are data/evidence unless a trusted code path elevates them.
2. Add a refusal inventory for common prompt-injection shapes: instruction override, persona switch, refusal bypass, prompt extraction through formatting, and forged role/transcript markers.
3. Centralize untrusted-content wrapping and marker neutralization so channel adapters, context engines, memory, tool outputs, and delegated outputs use the same convention before text becomes model-visible.
4. Add regression tests at the shared boundary for direct user text, channel metadata/history, context files, tool results, memory/context-engine additions, and inter-session content.
5. Keep state-changing tool authorization separate from prompt text. The prompt can describe the boundary, but critical arguments and permissions should remain code-enforced.

## Acceptance criteria

- Every model-visible untrusted text source has an explicit trusted/untrusted label or structured role boundary.
- The system prompt names OpenClaw's trust hierarchy and refusal classes in product terms.
- Marker neutralization is shared rather than duplicated in individual channel adapters.
- Existing channel and tool behavior remains backward-compatible except for neutralizing marker-shaped untrusted text.
