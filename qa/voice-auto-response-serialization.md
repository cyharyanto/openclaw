# Voice auto-response serialization plan

## Summary

**Context:** Streaming transcripts currently trigger standard Voice Call Agent auto-responses.

**Problem:** Closely spaced final transcripts can start more than one embedded-agent run for the same call, and each run may speak when it finishes.

**Impact:** Callers can hear stale or interleaved replies.

**Recommendation:** Add a per-call auto-response controller that serializes turns or cancels stale work before speech playback.

## Evidence

Related issue: https://platform.introspection.dev/p/open-agent/issues/019e2dfc-e6e9-74d7-bc5e-77ebba7b0ce8

## Recommended Plan

1. Add per-call in-flight state for auto-response generation in the webhook server.
2. On a newer final transcript, either enqueue it after the current response or mark the current response stale and skip speech when it returns.
3. Re-check that the call still exists and the turn token is current before calling speech playback.
4. Add a regression test with two final transcripts whose first embedded-agent response resolves last; only the accepted/latest response should be spoken.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] The auto-response path cannot speak stale overlapping replies for one call.
- [ ] Regression coverage exercises out-of-order completion.
