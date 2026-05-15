# Canonical chat abort keys

## Summary

**Context:** Gateway chat runs can be started through aliases such as the main session while the session loader resolves a canonical key for storage and run tracking.

**Problem:** The abort controller is registered under the raw request key, but the same run is tracked under the canonical key and abort compares exact strings.

**Impact:** A client that refreshes or switches from an alias to the canonical key can fail to stop its own in-flight run.

**Recommendation:** Store the canonical session key on abort controllers and normalize abort requests before comparing run ownership.

## Evidence

- [chat send canonicalizes the session](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/server-methods/chat.ts#L1980-L1990)
- [abort controller registration uses the raw key while run tracking uses the canonical key](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/server-methods/chat.ts#L2187-L2215)
- [abort helper requires exact session key equality](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/chat-abort.ts#L155-L170)
- Linked issue: https://platform.introspection.dev/p/open-claw/issues/019e2a64-c3df-7183-8c90-b9770791051c

## Recommended Plan

1. Resolve the canonical key once in `chat.send` and use it for abort controller state, run tracking, and late tool-event recipient matching.
2. In `chat.abort`, load or normalize the requested session key before comparing it to active run state.
3. Add regression coverage where a run starts through an alias and is aborted through the canonical key, plus the inverse path if supported.
4. Keep authorization checks based on the existing requester/device fields so canonicalization does not broaden abort authority.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Alias and canonical keys identify the same in-flight run for abort purposes.
- [ ] Cross-session abort attempts still fail.
- [ ] Regression tests cover the alias/canonical mismatch.
