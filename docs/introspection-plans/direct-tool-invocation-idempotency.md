# Direct tool invocation idempotency

## Summary

**Context:** Direct tool invocation lets SDK, HTTP, and Gateway callers run selected OpenClaw tools outside a model turn while passing an idempotency key.

**Problem:** The key is used as the tool-call identifier, but there is no completed or in-flight replay record around execution.

**Impact:** A caller that retries after a timeout can run the same side-effecting tool twice.

**Recommendation:** Add a small replay-safe invocation ledger for direct tool calls, scoped by caller surface, session, tool name, and idempotency key.

## Evidence

- [Shared direct invoke path](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/tools-invoke-shared.ts#L242-L280)
- [Gateway RPC handler](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/server-methods/tools-invoke.ts#L56-L72)
- [SDK docs showing idempotencyKey](https://github.com/cyharyanto/openclaw/blob/main/docs/concepts/openclaw-sdk.md#L223-L235)

## What I Found

The direct invoke path constructs a stable tool-call id from idempotencyKey, runs hooks, and executes the tool. The RPC handler and HTTP handler do not check for an existing in-flight or completed invocation before calling into that path.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add an in-memory bounded replay cache for direct tool invocations. | Small and fast; prevents common client retries during one Gateway process. | Does not survive restart. |
| B | Persist replay records under the existing session state directory. | Survives restart and aligns with durable side-effect safety. | Needs TTL/cleanup and careful result serialization. |
| C | Require callers to treat idempotencyKey as only a correlation id and rename/deprecate it. | Minimal code. | Keeps duplicate side effects and breaks current SDK expectations. |

## Recommended Plan

1. Implement option B for side-effecting safety, with a short in-flight record and a completed-result record keyed by surface, session key, tool name, and idempotency key.
2. Return the original result for exact duplicate completed calls and an explicit in-flight response for concurrent duplicates.
3. Record failures with a policy: replay validation failures, but allow retry for transient internal failures when no tool execution began.
4. Add HTTP and RPC tests that call the same tool twice with the same idempotency key and assert one execution.

## Acceptance Criteria

- [ ] Direct tool calls with the same idempotency key do not execute twice.
- [ ] Concurrent duplicate calls get a bounded in-flight response.
- [ ] Completed duplicate calls replay the original result.
- [ ] TTL and cleanup behavior are documented in tests or code.
