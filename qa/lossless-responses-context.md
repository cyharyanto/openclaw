# Lossless Responses context handling

## Summary

**Context:** Gateway's Responses-compatible endpoint validates structured input items before building an OpenClaw agent prompt.

**Problem:** The schema accepts function calls, reasoning, and item references, but prompt assembly drops those items and keeps only messages plus function outputs.

**Impact:** A valid request can reach the agent with the associated tool call, reasoning context, or referenced item missing.

**Recommendation:** Either preserve every supported item type in the flattened prompt with clear provenance or reject unsupported item sequences explicitly.

## Evidence

- [schema accepts function calls, function outputs, reasoning, and item references](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/open-responses.schema.ts#L97-L144)
- [prompt builder drops reasoning and item references and omits function calls](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/openresponses-prompt.ts#L25-L69)
- [shared prompt helper treats the last user or tool entry as current](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/agent-prompt.ts#L17-L35)
- Linked issue: https://platform.introspection.dev/p/open-claw/issues/019e2a65-57fd-731e-b8ad-a1c4a16f9be1

## Recommended Plan

1. Decide which Responses item types Gateway truly supports in this compatibility layer.
2. For supported types, render them into prompt context with role, call id, and reference provenance preserved.
3. For unsupported or incomplete sequences, return a specific 400 instead of dropping context.
4. Add tests for function call plus output, bare output, reasoning-only, and item-reference cases.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Accepted Responses items are preserved in agent-visible context.
- [ ] Unsupported item sequences are rejected before dispatch.
- [ ] Tests cover both preserved and rejected structured histories.
