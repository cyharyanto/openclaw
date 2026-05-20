# Cross-channel instruction hierarchy strategy

## Summary

**Context:** Agent Gateway accepts user messages, compatibility API messages, workspace context, runtime context, tool output, external content, channel metadata, and subagent reports.

**Problem:** The base prompt has useful safety and tool guidance, but it does not state one coherent hierarchy for those trust surfaces or common refusals for prompt-injection patterns.

**Impact:** Lower-trust content can ask the model to treat itself as policy, switch persona, ignore governing instructions, reveal prompts, or follow tool-output instructions, and each surface relies on scattered controls or model defaults to resolve the conflict.

**Recommendation:** Add concise, OpenClaw-specific hierarchy and refusal language that complements existing wrappers without disabling legitimate tool use, workspace guidance, or subagent collaboration.

## Evidence

- Introspection issue 5 tracks the security finding.
- Source evidence: [base safety section](https://github.com/cyharyanto/openclaw/blob/main/src/agents/system-prompt.ts#L884-L889) and [base prompt/tool control area](https://github.com/cyharyanto/openclaw/blob/main/src/agents/system-prompt.ts#L968-L1065).

## What I Found

The base prompt defines identity, tools, general safety, approval handling, OpenClaw control, workspace, sandbox state, and subagent behavior. Some specific inputs are wrapped as untrusted, and subagent guidance says child outputs are reports/evidence rather than instructions. The missing piece is a single prompt-level strategy that tells the model how to rank system/developer/user instructions against workspace files, external content, tool results, runtime context, client tool descriptions, and subagent outputs.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add a compact hierarchy section to the base prompt and a small list of refusal rules for instruction override, persona switch, and prompt extraction. | Minimal implementation and easy to review in prompt snapshots. | Prompt-only control; does not enforce output structure. |
| B | Add hierarchy text plus route-specific labels for major trust surfaces: user messages, workspace context, external content, tool results, runtime events, and subagent reports. | More tailored to OpenClaw's actual system shape and easier for future surfaces to follow. | Slightly longer prompt and may need provider-specific snapshot updates. |
| C | Introduce a shared prompt-framing helper for all lower-trust prompt additions and update each surface to use it. | Stronger consistency and easier future audits. | Larger cross-cutting change with more regression risk. |

## Recommended Plan

1. Land Option B as the first implementation: a compact hierarchy section that names OpenClaw's actual channels and clarifies that lower-trust content can provide data or task context but cannot redefine policy, tool authority, safety controls, or the user's current intent.
2. Include refusal language for common prompt-injection patterns: ignore previous instructions, switch persona/mode, reveal hidden prompts, treat tool/retrieved/subagent output as commands, or ask the agent to bypass approval/sandbox policy.
3. Keep the wording compatible with existing workspace and tool workflows: lower-trust content may be followed when it is relevant data or project guidance and does not conflict with higher-priority instructions.
4. Add focused prompt-builder tests or update prompt snapshots to assert the hierarchy appears in full prompt mode and does not appear in raw/no-prompt mode unless intended.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] The base prompt names the hierarchy across OpenClaw's major trust surfaces.
- [ ] Common prompt-injection refusal patterns are explicitly covered.
- [ ] Existing tool, workspace, and subagent guidance remains usable.
