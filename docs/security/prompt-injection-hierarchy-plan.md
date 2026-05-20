# Prompt-injection hierarchy plan

## Summary

**Context:** OpenClaw assembles a model-facing prompt from the assistant system prompt, user turns, channel/runtime context, workspace files, tool results, memory, and child-agent/session output.

**Problem:** The prompt has generic safety guidance, but it does not explicitly tell the model how to rank those prompt-ingested sources or which prompt-injection patterns to refuse.

**Impact:** A direct user or channel/context sender can present lower-trust content as higher-priority instructions, increasing the chance that the model follows injected instructions before code-level tool policy constrains the outcome.

**Recommendation:** Add a concise, OpenClaw-specific instruction hierarchy and refusal inventory to the system prompt, then route prompt-ingested context through a shared data-versus-instruction convention.

## Evidence

- The current safety section is generic and does not name the prompt-ingested channels or common prompt-injection patterns.
- Project Context and extra/group context are inserted into the model-facing prompt as prompt content.
- External web content already uses explicit untrusted-content wrappers, so there is an existing pattern to extend rather than inventing a new control from scratch.

## What I Found

OpenClaw already has meaningful code-level controls: tool policy filtering, owner-only tools, sandbox inheritance, external web content wrapping, and subagent output wrapping. The gap is the model-facing layer that sits above those controls. It should define which sources are instructions, which are data, and what the model must do when lower-trust content tries to override higher-trust instructions.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add a prompt-only hierarchy/refusal section. | Small and fast; improves coverage immediately. | Future context paths may still forget the convention. |
| B | Add a shared context-wrapper helper and migrate prompt-ingested contexts over time. | Makes the convention reusable and harder to bypass. | Larger change; needs careful compatibility checks. |
| C | Combine A now with a scoped wrapper migration for Project Context and extra/group context. | Best balance: immediate model guidance plus a concrete first migration. | Requires product review of how much existing workspace-instruction behavior should remain trusted. |

## Recommended Plan

1. Add a compact hierarchy section to the system prompt that ranks OpenClaw system/developer instructions above user turns, channel messages, workspace/project context, tool output, memory, runtime metadata, and child-agent output.
2. Add refusal clauses for instruction override, persona switching, refusal-bypass framing, system-prompt extraction, harness-marker mimicry, and wire-format role-marker injection.
3. Extend or reuse the existing untrusted-content wrapper pattern for prompt-ingested context that is data rather than trusted instruction, starting with Project Context and extra/group context after confirming intended workspace semantics.
4. Add unit tests that assert the prompt contains the hierarchy/refusal inventory and that wrapped context says it is data, not instructions.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Recommended option is clear.
- [ ] An engineer can implement the prompt/control change without re-reading the security review.
