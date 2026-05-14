# Visible subagent registry persistence state

## Summary

**Context:** OpenClaw persists subagent run records so parent sessions, status tools, and restart recovery can reason about child work and delivery state.

**Problem:** Registry read and write failures are swallowed and fall back to in-memory state.

**Impact:** Child completion, delivery, or recovery evidence can disappear without a visible degraded-state signal.

**Recommendation:** Surface registry persistence failures, retry when practical, and expose degraded registry health to the coordinator/operator.

## Evidence

- [Persistence wrapper](https://github.com/cyharyanto/openclaw/blob/8046b5e4621b1f797ed6cbcc6f384af299b3cc8c/src/agents/subagent-registry-state.ts#L7-L12) catches and ignores save failures.
- [Snapshot read path](https://github.com/cyharyanto/openclaw/blob/8046b5e4621b1f797ed6cbcc6f384af299b3cc8c/src/agents/subagent-registry-state.ts#L45-L52) catches disk read failures and falls back to local memory.
- [Durable store](https://github.com/cyharyanto/openclaw/blob/8046b5e4621b1f797ed6cbcc6f384af299b3cc8c/src/agents/subagent-registry.store.ts#L177-L193) is the source intended to preserve registry state across processes/restarts.

Related Introspection issue: 019e25ea-fc61-747f-94dd-136800647f9a.

## What I Found

The registry has useful durable-state mechanics and lifecycle code that records completion and delivery outcomes. The weak point is that the adapter suppresses I/O failures, so downstream code can continue as if durability exists when it does not.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Make persistence failures return a typed degraded state and expose it through subagent status/control surfaces. | Clear recovery signal without necessarily crashing active work. | Requires callers to thread and render degraded state. |
| B | Throw on persistence failures for state transitions that must be durable. | Strong correctness boundary; easier to test. | Can interrupt active workflows on transient disk issues. |
| C | Keep best-effort writes but add structured warning events and retry/backoff. | Low disruption; improves operator visibility. | Still risks stale state if callers ignore degraded warnings. |

## Recommended Plan

1. Use Option A plus retry/backoff from Option C for a balanced reliability posture.
2. Change registry state helpers to report read/write errors instead of swallowing them.
3. Thread registry health into subagent list/status/control outputs and parent completion handling.
4. Add tests for write failure, read failure, recovery after the store becomes writable, and status output when durability is degraded.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Recommended option is clear.
- [ ] Engineer can start without re-reading all review notes.
