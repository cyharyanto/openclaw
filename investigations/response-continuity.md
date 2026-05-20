# Responses follow-up continuity across restarts

## Summary

**Context:** The `/v1/responses` compatibility endpoint lets clients continue a conversation by sending `previous_response_id` instead of resending the full input history.

**Problem:** The gateway currently remembers the response-to-session mapping only in process memory, so a restart, deploy, or different worker can leave a valid prior response ID unresolved.

**Impact:** Callers that rely only on `previous_response_id` can receive a fresh-session answer that omits prior context, especially for anonymous requests that do not also provide a stable session key or user value.

**Recommendation:** Persist response continuity in gateway-owned session metadata and fail clearly when a requested prior response cannot be resolved.

## Evidence

- The response mapping is a module-local map with TTL and entry eviction in `src/gateway/openresponses-http.ts`.
- When lookup misses, the adapter falls back to the resolved request session key instead of telling the client that the prior response chain is unavailable.
- Official OpenAI docs describe `previous_response_id` as a way to chain responses that build on each other or fork history.

## What I Found

The current implementation is reliable only while the same process still holds the response ID in memory. That is enough for a single long-lived local process, but it is weaker than the compatibility contract when the gateway restarts, runs multiple workers, or routes a follow-up to a different process.

Explicit `x-openclaw-session-key` or stable `user` routing can reduce the impact because fallback may still land in the same session, but anonymous `previous_response_id`-only callers get a random new session after the map is gone.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Persist response ID to session key mappings in the session store or a small sidecar store scoped by auth subject, agent, and requested session key. | Preserves compatibility across restart and worker boundaries. | Needs cleanup/TTL handling and careful redaction of auth-derived keys. |
| B | Encode enough session routing in generated response IDs to recover the session after restart. | Avoids a separate store lookup. | Response IDs become structured compatibility state and need tamper protection. |
| C | Return a clear error when `previous_response_id` is unknown instead of falling back. | Prevents silent context loss with a small change. | Does not provide restart-safe continuity unless clients also send full history or explicit session routing. |

## Recommended Plan

1. Start with option C as the safety baseline: if `previous_response_id` is present and cannot be resolved, return a recoverable invalid-request error instead of silently using a fresh anonymous session.
2. Add option A for full continuity: persist mappings with the same scope fields already used in memory and keep the existing TTL/entry-cap behavior in the cleanup path.
3. Add tests for anonymous follow-up after clearing in-memory state, stable `user` fallback, explicit session key fallback, auth-scope mismatch, TTL expiry, and restart-like reload.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] `previous_response_id`-only continuity either survives process restart or fails with a clear client-visible error.
- [ ] Explicit session key and stable user routing behavior remains documented and tested.
- [ ] Mapping cleanup keeps bounded storage and does not persist raw bearer tokens.
