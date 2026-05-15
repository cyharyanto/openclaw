# Strict Chat Completions validation

## Summary

**Context:** Gateway exposes an OpenAI-compatible Chat Completions endpoint that flattens message history into an OpenClaw agent prompt.

**Problem:** Malformed or unsupported message records are silently coerced or skipped before dispatch.

**Impact:** Clients can receive an answer to a truncated conversation instead of an actionable request error.

**Recommendation:** Validate the Chat Completions request and message sequence before prompt assembly, mirroring the stricter Responses validation style.

## Evidence

- [non-array messages become an empty list and unsupported content is dropped](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/openai-http.ts#L361-L393)
- [malformed assistant tool calls are skipped](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/openai-http.ts#L416-L440)
- [prompt assembly skips invalid roles and empty records](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/openai-http.ts#L586-L635)
- Linked issue: https://platform.introspection.dev/p/open-claw/issues/019e2a65-3150-70e4-94b2-e27c77fe570c

## Recommended Plan

1. Add a schema or validator for Chat Completions requests before `buildAgentPrompt` runs.
2. Reject non-array or empty `messages`, missing roles, unsupported roles, malformed content parts, and malformed tool-call records with specific 400 errors.
3. Preserve existing accepted text/image paths and current sampling/tool validation behavior.
4. Add tests for malformed messages that currently get skipped and for valid mixed text/image/tool histories.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Invalid message history is rejected before agent dispatch.
- [ ] Error messages identify the malformed field or message index.
- [ ] Existing valid compatibility requests still pass.
