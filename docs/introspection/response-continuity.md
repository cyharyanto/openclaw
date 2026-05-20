# Previous response follow-ups can silently lose session context

## Summary

**Context:** The OpenResponses compatibility endpoint accepts `previous_response_id` so clients can chain follow-up turns without resending all prior context.

**Problem:** The response-to-session mapping is process-local, capped, and time-limited; when the mapping is missing, the request silently falls back to a fresh resolved session.

**Impact:** A client can send a follow-up after a Gateway restart or idle period and get an answer that appears valid but lacks the previous conversation context.

**Recommendation:** Preserve the mapping for the supported continuity window, or fail clearly when the supplied previous response cannot be resolved.

## Evidence

- [Response session map](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/openresponses-http.ts#L75-L90) is in memory and evicts entries after 30 minutes or map overflow.
- [Session resolution](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/openresponses-http.ts#L636-L643) uses `previousSessionKey ?? resolved.sessionKey`, so a missing previous id becomes a fresh session instead of a stale-continuity failure.
- Related Introspection issue: issue 3.

## What I Found

OpenClaw already has durable per-agent session state, but the compatibility response-id indirection is not durable. The risk is the silent fallback: callers are not told that the previous response id was stale, evicted, or lost on restart.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Persist response id to session key mappings alongside Gateway/session state, with TTL metadata. | Preserves follow-up continuity across restarts for the supported window. | Adds storage lifecycle and cleanup logic. |
| B | Keep the in-memory map, but when `previous_response_id` is supplied and missing, return a clear stale-continuity error. | Minimal change; prevents silent context loss. | Clients must recover by resending conversation history or opening a new session. |
| C | Support explicit conversation/session identifiers and require clients to use those for durable continuity. | Clarifies API contract and avoids unbounded response id storage. | Larger compatibility design decision. |

## Recommended Plan

1. Implement option B first to remove silent context loss.
2. If product compatibility requires restart-safe chaining, add option A as a follow-up with bounded retention and cleanup.
3. Add tests for missing, expired, and restart-simulated `previous_response_id` behavior.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] A supplied but unresolved previous response id never silently starts a fresh session.
- [ ] Tests cover missing and expired previous response mappings.
