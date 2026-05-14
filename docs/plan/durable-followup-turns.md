# Durable accepted follow-up turns

## Summary

**Context:** When a session already has an active assistant run, OpenClaw can enqueue follow-up user turns and drain them after the active run finishes.

**Problem:** Accepted follow-ups live only in a process-global memory queue until drained.

**Impact:** A Gateway restart or crash can drop an accepted user turn before it is added to durable transcript or recovery state.

**Recommendation:** Persist accepted follow-ups before acknowledging them as queued, then replay or fail them explicitly during restart recovery.

## Evidence

- [Busy-run enqueue path](https://github.com/cyharyanto/openclaw/blob/8046b5e4621b1f797ed6cbcc6f384af299b3cc8c/src/auto-reply/reply/agent-runner.ts#L1184-L1204) enqueues a follow-up while the active run continues.
- [Queue state](https://github.com/cyharyanto/openclaw/blob/8046b5e4621b1f797ed6cbcc6f384af299b3cc8c/src/auto-reply/reply/queue/state.ts#L23-L30) stores follow-ups in a process-global map.
- [Enqueue implementation](https://github.com/cyharyanto/openclaw/blob/8046b5e4621b1f797ed6cbcc6f384af299b3cc8c/src/auto-reply/reply/queue/enqueue.ts#L59-L108) appends to memory and returns success before any durable write.

Related Introspection issue: 019e25ea-fbb3-772c-92ad-5fec391abdb8.

## What I Found

The queue has useful per-process behavior: dedupe, batching, idle restart, and drain retries. Those controls do not survive a process restart, and the accepted follow-up is not durably represented before the queue drains.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add a durable pending-followup store keyed by session/queue identity, write before accepting, delete after successful drain. | Directly fixes crash/restart loss; aligns with existing recovery patterns. | Requires schema/state migration and replay ordering rules. |
| B | Append a pending user-turn marker to the session transcript before enqueueing. | Reuses existing durable transcript infrastructure. | Needs careful handling so pending turns do not confuse model history before replay. |
| C | Do not acknowledge queued follow-ups until they start draining. | Avoids false acceptance. | Worse user experience and still does not preserve the intended turn. |

## Recommended Plan

1. Implement Option A unless transcript ownership makes Option B simpler after design review.
2. Persist route identity, prompt text, message id, image references, queue settings needed for replay, and enqueue timestamp.
3. On startup, recover pending follow-ups by either replaying them after the active session is safe or surfacing a clear failed-delivery notice.
4. Add tests for queued follow-up persistence, recovery after simulated restart, duplicate message-id handling, and cleanup after successful drain.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Recommended option is clear.
- [ ] Engineer can start without re-reading all review notes.
