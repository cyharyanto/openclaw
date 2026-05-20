# Responses tool choice can succeed without the required tool call

## Summary

**Context:** OpenResponses accepts required or named function tool choices from OpenAI-compatible clients.

**Problem:** Required and named choices narrow the tools and add prompt text, but the success path does not validate that the required call actually happened.

**Impact:** Downstream clients can skip required application code because a request that demanded a tool call may complete with ordinary assistant text.

**Recommendation:** Treat required and named tool choices as post-run contracts: validate the output and retry or fail before returning success.

## Evidence

- [Tool choice handling](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/openresponses-http.ts#L278-L317) enforces required/named choices only by narrowing tools and adding a `must call` prompt.
- [Non-stream success handling](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/openresponses-http.ts#L713-L790) returns `status: completed` with assistant text whenever no pending tool calls are present.
- Related Introspection issue: issue 4.

## What I Found

The endpoint validates unknown named tools and can shape real tool calls correctly when the model produces them. The missing control is after generation: when the request demanded a call and the model did not call one, the endpoint still emits a successful text response.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | After the run, validate that required/named tool-choice requests produced at least one matching pending tool call; otherwise return a failed response. | Deterministic and simple. | No automatic recovery for a model miss. |
| B | Retry once with concrete feedback when the required call is missing, then fail if still absent. | Better compatibility when the miss is repairable. | Adds latency and retry complexity. |
| C | Reject required/named tool choice as unsupported until deterministic enforcement exists. | Honest contract and small change. | Less compatible for clients that depend on tool choice. |

## Recommended Plan

1. Start with option A or C; do not keep prompt-only enforcement for accepted hard contracts.
2. If option A is selected, apply the same validation to streaming finalization before `response.completed` or equivalent terminal success.
3. Add tests for `tool_choice: "required"` and named function choice where the mocked agent returns text without tool calls.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Accepted required/named tool-choice requests cannot return successful text without the required tool call.
- [ ] Tests cover non-stream and streaming behavior, or the unsupported response is documented and tested for both.
