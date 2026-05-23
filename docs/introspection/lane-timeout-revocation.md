# Lane timeout authority revocation plan

## Summary

**Context:** Lane concurrency prevents multiple agent turns from mutating the same logical work surface at the same time.

**Problem:** A task timeout currently rejects the queued promise and allows later lane work to run, but the original task promise may still be executing and can keep side-effect authority.

**Impact:** A stuck or slow turn can continue writing files, sending messages, or mutating session state after a later turn starts, which defeats the lane's serialization contract.

**Recommendation:** Treat timeout as an authority transition, not just a promise rejection: cancel the old task where possible and revoke or fence side effects before later work can proceed.

## Evidence

- [Timeout race](https://github.com/cyharyanto/openclaw/blob/main/src/process/command-queue.ts#L206-L238) rejects on timer expiry but only attaches a late-error logger to the original task promise.
- [Queue completion](https://github.com/cyharyanto/openclaw/blob/main/src/process/command-queue.ts#L280-L301) pumps later queued work after the timeout path rejects.
- [Current timeout test](https://github.com/cyharyanto/openclaw/blob/main/src/process/command-queue.test.ts#L358-L383) asserts that a second task runs after a never-resolving first task times out.

## What I Found

The previous lane-timeout issue was closed, but the linked PR was a plan-only branch and was not merged. Current main still releases lane capacity after timeout without proving the old work stopped or lost authority to mutate shared state.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Pass an AbortSignal into queued tasks and require side-effecting tasks to observe it before continuing. | Clear cancellation contract and aligns with existing abort-aware code. | Requires changing task signatures and callers incrementally. |
| B | Add a lane generation or side-effect token checked by shared mutation surfaces after timeout/reset. | Protects against non-cooperative tasks that ignore abort. | Requires identifying the right mutation boundaries. |
| C | Keep the lane occupied after timeout until the old task settles or an owner explicitly resets it. | Strongest serialization guarantee. | A stuck task can block a lane indefinitely without separate recovery controls. |

## Recommended Plan

1. Combine options A and B: propagate cancellation to queued task owners and add a generation/authority fence around high-risk shared side effects.
2. Keep or expose a manual/reset path for operators, but make reset explicitly revoke stale authority before pumping queued work.
3. Update timeout tests so the second task is admitted only after cancellation or revocation is proven, not merely after the timer fires.
4. Add regression coverage for stale work attempting a message/session/file side effect after the lane moved to a newer generation.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Recommended option is clear.
- [ ] Engineer can start without re-reading all prior reviews.
