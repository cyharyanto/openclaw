# Lane timeout drain contract

## Summary

**Context:** OpenClaw uses command lanes to serialize or bound concurrent agent work across sessions, subagents, cron runs, and embedded model attempts.

**Problem:** A lane timeout currently rejects the queued command and releases queue capacity while the underlying task promise can continue running.

**Impact:** A stuck model call, tool execution, or compaction cleanup can retain transcript, tool, or delivery authority after a later turn has started.

**Recommendation:** Add an explicit timeout contract that aborts and drains timed-out work, or quarantines it so stale work cannot overlap later turns or perform side effects.

## Evidence

- [Queue timeout race](https://github.com/cyharyanto/openclaw/blob/main/src/process/command-queue.ts#L206-L238) races the task against a timer and keeps the original promise alive after timeout.
- [Lane pump](https://github.com/cyharyanto/openclaw/blob/main/src/process/command-queue.ts#L272-L295) removes the active task and pumps later work after the timeout rejection.
- [Embedded run lane timeout](https://github.com/cyharyanto/openclaw/blob/main/src/agents/pi-embedded-runner/run.ts#L380-L388) applies these lane timeouts to embedded agent runs.

## What I Found

The embedded runner already uses abort signals internally, but the queue layer cannot prove that timed-out work has actually stopped before it admits more work. JavaScript promises cannot be forcibly killed, so the fix should be a coordinated runtime contract rather than a generic Promise cancellation helper.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add an abort-and-drain callback to queue entries; a timed-out entry stays counted until the callback resolves or a hard quarantine threshold is reached. | Preserves lane serialization and makes cleanup explicit. | Requires call sites to provide meaningful drain behavior. |
| B | Mark timed-out tasks as quarantined and revoke side-effect authority by run id/session token before releasing the lane. | Prevents late transcript/delivery/tool effects even if code keeps running. | Requires all side-effect boundaries to check the authority token. |
| C | Remove lane task timeouts for agent work and rely only on runner-level abort/timeout logic. | Avoids overlap from queue-level early release. | A truly stuck task can block the lane indefinitely without an operator recovery path. |

## Recommended Plan

1. Start with an abort-and-drain contract for embedded agent queue entries, because it addresses the current queue-level early release without requiring immediate changes to every side-effect boundary.
2. Add a hard quarantine fallback for tasks that do not drain, and make late transcript/delivery/tool writes check an active run authority token where feasible.
3. Keep the user-facing timeout/error response, but do not let later lane work start until stale work is either drained or quarantined.
4. Add tests where a timed-out task resolves late and attempts a side effect after another task is queued.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Recommended option is clear.
- [ ] Engineer can start without re-reading the review notes.
