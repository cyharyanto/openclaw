# Chat pinned tool_choice compatibility

## Summary

**Context:** OpenAI-compatible Chat clients can request that the model call a specific function or require a tool call.

**Problem:** The Chat compatibility endpoint rejects pinned and required tool choice, even though the Responses endpoint already maps those choices onto client-tool filtering and instructions.

**Impact:** Deterministic function-routing workflows fail with a 400 on Chat Completions despite the requested tool being available.

**Recommendation:** Align Chat tool-choice handling with the existing Responses client-tool path.

## Evidence

- [Chat tool_choice handling](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/openai-http.ts#L202-L224)
- [Responses tool_choice handling](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/openresponses-http.ts#L279-L313)

## What I Found

The Chat handler accepts `auto` and `none`, rejects `required`, and rejects every object-shaped tool choice. The Responses handler supports `required` and pinned function choices by validating the target name, filtering the tool list, and adding a model-facing instruction.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Port the Responses tool-choice behavior to Chat. | Consistent compatibility behavior and small surface area. | Prompt-based requirement is not a hard provider-level guarantee. |
| B | Add a deterministic runtime gate that fails the turn unless the pinned tool is called. | Stronger behavior. | More complex and may need provider-specific stop handling. |
| C | Keep rejecting pinned tool choice but document it as unsupported. | Minimal code. | Leaves a public compatibility gap. |

## Recommended Plan

1. Implement option A first: validate the requested Chat tool name, filter to the matched client tool, and add a clear instruction for required or pinned choices.
2. Keep `tool_choice` errors explicit when no tools are provided or the requested tool name is unknown.
3. Share helper logic with Responses if practical to avoid drift.
4. Add Chat HTTP tests for `required`, pinned known tool, and pinned unknown tool.

## Acceptance Criteria

- [ ] Chat-compatible `tool_choice: "required"` works when tools are present.
- [ ] Chat-compatible pinned function choice works for known tools.
- [ ] Unknown or malformed tool choices still return clear 400 errors.
- [ ] Chat and Responses tool-choice behavior stay aligned through shared tests or helpers.
