# Transactional Gateway hot reload

## Summary

**Context:** Gateway hot reload swaps runtime services such as cron, channels, MCP runtimes, and health monitoring while the process stays alive.

**Problem:** Reload applies live side effects before the final state update, and the failure path restores only secrets/auth generation.

**Impact:** A later reload failure can leave handlers pointing at stale state while newly started services continue outside the published runtime state.

**Recommendation:** Treat hot reload as a commit/rollback operation with explicit compensating actions for every side effect.

## Evidence

- [hot reload creates next state before applying subsystem changes](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/server-reload-handlers.ts#L240-L327)
- [channel restart can fail after earlier side effects](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/server-reload-handlers.ts#L354-L388)
- [failure path restores secrets/auth generation only](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/server-reload-handlers.ts#L525-L540)
- Linked issue: https://platform.introspection.dev/p/open-claw/issues/019e2a64-ea9d-7067-a9c8-bf928904239a

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Stage new services, then swap state after all start successfully; stop old services after commit. | Strongest consistency for cron/health services. | Requires service constructors to support staged startup and cleanup. |
| B | Keep current order but register rollback callbacks after each side effect. | Smaller change and easier to land incrementally. | More edge cases if rollback itself fails. |
| C | Publish partial state after each subsystem change with explicit degraded status. | Avoids hidden stale pointers. | Exposes transient mixed configuration and needs careful operator UX. |

## Recommended Plan

1. Inventory every hot-reload side effect and define its commit and rollback action.
2. Implement a reload transaction helper that records cleanup/rollback callbacks as each step succeeds.
3. Prefer staged new-service startup for cron and health monitor, then state swap, then old-service stop.
4. Add a regression test that forces a later channel restart failure after cron replacement and asserts runtime state is not stale or orphaned.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Every hot-reload side effect has an explicit commit/rollback story.
- [ ] Failed reload leaves Gateway state and live services aligned.
- [ ] Regression coverage exercises a late failure after an earlier subsystem swap.
