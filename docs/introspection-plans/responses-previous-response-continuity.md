# Responses previous_response_id continuity

## Summary

**Context:** The Responses compatibility endpoint supports `previous_response_id` by mapping response ids back to OpenClaw session keys.

**Problem:** That mapping is process-local, bounded to 30 minutes, and capped at 500 entries.

**Impact:** Follow-ups after a Gateway restart, process handoff, or cache eviction can silently land in a fresh session and lose prior context.

**Recommendation:** Make the response-to-session link recoverable, or fail explicitly when it cannot be recovered.

## Evidence

- [Process-local response map](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/openresponses-http.ts#L75-L90)
- [previous_response_id lookup and fallback](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/openresponses-http.ts#L636-L642)
- [response link storage](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/openresponses-http.ts#L671-L673)

## What I Found

The handler stores response id to session key links in memory. When a follow-up lookup misses, the handler falls back to the newly resolved session key rather than recovering the intended prior session or telling the client that the link is unavailable.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Persist response id links under existing session state. | Keeps `previous_response_id` useful across restarts. | Requires TTL/cleanup and auth-scope metadata. |
| B | Encode a recoverable session reference into generated response ids. | No separate store lookup. | Changes id format and needs tamper protection. |
| C | Return a clear error on lookup miss and tell clients to pass full input or an explicit session key. | Avoids silent context loss. | Less compatible with clients expecting transparent continuity. |

## Recommended Plan

1. Implement option A when the request is tied to a durable OpenClaw session, storing response id, session key, auth subject hash, agent id, requested session key, and timestamp.
2. On lookup miss, check the durable store before falling back.
3. If neither memory nor durable storage can resolve the link, return an explicit recoverable error instead of silently creating a fresh thread.
4. Add restart-style tests by clearing the in-memory map and verifying the follow-up still resolves or fails loudly.

## Acceptance Criteria

- [ ] `previous_response_id` follow-ups do not silently switch to a fresh session after memory loss.
- [ ] Auth/session scope checks still prevent cross-user response id reuse.
- [ ] Expired or unknown response ids produce a clear recovery path.
- [ ] TTL/cleanup behavior is covered by tests.
