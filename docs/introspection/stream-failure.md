# Streaming chat can report internal failures as normal completions

## Summary

**Context:** The OpenAI-compatible Chat Completions stream should let clients distinguish generated assistant content from a failed run.

**Problem:** Unknown runner failures in the streaming path are emitted as assistant text with a normal stop marker.

**Impact:** A streaming client can treat a failed turn as complete content and skip retry or error handling.

**Recommendation:** Emit a stream failure shape for unknown runner failures instead of a normal assistant content chunk.

## Evidence

- [Streaming error path](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/openai-http.ts#L1165-L1210) maps known errors to error frames, but unknown errors write `Error: internal error` as assistant content with `finishReason: "stop"`.
- Related Introspection issue: issue 2.

## What I Found

The non-streaming path maps failures to HTTP errors, and the streaming path already has failure handling for mapped errors. The gap is the final unknown-error fallback, which emits ordinary assistant content and then finalizes the stream.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | For unknown streaming failures, send an SSE error payload and close the stream. | Matches existing mapped-error behavior and avoids false success. | Some clients may need to handle an error frame after headers were already sent. |
| B | Emit an OpenAI-style terminal error event/commentary contract and never send `finish_reason: stop`. | Gives clients an explicit terminal signal. | Needs careful compatibility testing across SDK consumers. |

## Recommended Plan

1. Replace the unknown-error assistant-content fallback with a failure frame that cannot be parsed as a successful assistant stop.
2. Add a regression test that forces `agentCommandFromIngress` to throw an unknown error during streaming.
3. Assert the stream does not contain a normal assistant content chunk with `finish_reason: "stop"` for the failure.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Unknown streaming runner failures cannot be emitted as successful assistant stops.
- [ ] Regression coverage proves failed streams surface a failure signal.
