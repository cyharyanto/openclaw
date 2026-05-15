# Queued compaction write lock

## Summary

**Context:** Agent transcripts are durable session state. The documented contract says transcript rewrites, compaction, and truncation paths must acquire the process-aware session write lock.

**Problem:** Direct compaction takes that lock, but queued context-engine-owned compaction can capture a checkpoint and rotate the transcript without taking the same lock at this layer.

**Impact:** A concurrent gateway or CLI writer can update the transcript while queued compaction snapshots or rotates it, leaving future runs with stale, missing, or inconsistent context.

**Recommendation:** Acquire the session write lock around context-engine-owned checkpoint/compaction/rotation work that reads or rewrites the active transcript, or make the context-engine contract explicitly enforce the same lock before these helpers are called.

## Evidence

- [Queue compaction path](https://github.com/cyharyanto/openclaw/blob/8046b5e4621b1f797ed6cbcc6f384af299b3cc8c/src/agents/pi-embedded-runner/compact.queued.ts#L115-L189)
- [Direct compaction lock acquisition](https://github.com/cyharyanto/openclaw/blob/8046b5e4621b1f797ed6cbcc6f384af299b3cc8c/src/agents/pi-embedded-runner/compact.ts#L943-L950)
- [Transcript lock contract](https://github.com/cyharyanto/openclaw/blob/8046b5e4621b1f797ed6cbcc6f384af299b3cc8c/docs/concepts/agent-loop.md#L51-L66)
- [Successor transcript writer](https://github.com/cyharyanto/openclaw/blob/8046b5e4621b1f797ed6cbcc6f384af299b3cc8c/src/agents/pi-embedded-runner/compaction-successor-transcript.ts#L89-L96)

## What I Found

The queued path serializes through in-process lanes, but the documented lock is file-based and process-aware. That distinction matters for other writers that bypass the same in-process queue or run in another process.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Acquire `acquireSessionWriteLock` in the queued context-engine path around transcript snapshot and rotation. | Local, easy to audit, aligns with direct compaction. | Must avoid double-locking if engine implementations also lock. |
| B | Move lock ownership into context-engine compaction contract and require engines to return proof/metadata. | Clear plugin boundary for custom engines. | Larger contract change and harder to enforce for current helpers. |
| C | Only lock the rotation helper. | Smaller change. | Still leaves checkpoint snapshot and engine transcript reads racing. |

## Recommended Plan

1. Prefer Option A unless an engine already holds the lock and can make reentrant ownership explicit.
2. Include `allowReentrant` only when the caller can prove one logical writer owns the lock.
3. Add a regression test that exercises context-engine-owned compaction with rotation enabled and asserts lock acquisition before transcript read/write helpers.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Queued context-engine compaction cannot read or rotate the active transcript without the session write lock.
- [ ] Tests cover the queued/context-engine path, not only direct compaction.
