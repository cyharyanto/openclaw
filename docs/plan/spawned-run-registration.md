# Spawned-run durable registration plan

## Summary

**Context:** OpenClaw tracks spawned native subagents and ACP sessions so the parent can receive completion delivery, cleanup state, and restart recovery.

**Problem:** The tracked child run can begin before its registry record is durable. Native subagents start the child agent turn and then register the run. ACP sessions accept a child run and then register it; the current cleanup path already notes that an already-started ACP run may still finish in the background.

**Impact:** If the gateway or process stops after the child run is accepted but before registration completes, the child may keep running or leave session state without a parent-visible completion or automatic recovery path.

**Recommendation:** Make spawned-run startup replay-safe by persisting a pending tracked-run record before starting both native and ACP child execution, or by adding an equivalent recoverable startup record keyed by the planned run id.

## Evidence

- Native subagent startup calls the gateway agent method before registering the spawned run.
- ACP startup accepts a child run before registering it, and the current error path treats cleanup as best effort because the run may already finish in the background.
- Restart recovery scans active tracked run records; a child accepted before registration is outside that recovery path.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Register a pending run before child execution using the planned idempotency/run id, then mark it started after the gateway accepts the run. | One state model for completion, cleanup, and recovery; closes both native and ACP windows. | Requires registry states to represent pending/start-failed cleanly. |
| B | Add a separate spawned-run startup ledger that records child session, requester, task, and planned run id before execution. | Lower risk to current active-run semantics. | Adds another state surface that must be reconciled with the registry. |
| C | Keep current ordering and add a best-effort post-restart scan for child sessions without registry records. | Avoids startup refactor. | Heuristic recovery is weaker and may miss or duplicate work. |

## Recommended Plan

1. Add a pending tracked-run state or startup ledger written before native `agent` calls and before ACP run acceptance paths become externally active.
2. Reconcile the pending record when the child run accepts, fails before start, or fails after start but before normal registration completion.
3. Extend restart recovery to resume or notify for pending/accepted spawned runs that lack a completed registration transition.
4. Add tests for native and ACP interruption windows: accepted-before-registration, registration failure after accepted run, and restart recovery from pending state.

## Acceptance Criteria

- [ ] Native and ACP spawned-run paths both write recoverable parent/child metadata before child execution can outlive the caller.
- [ ] A registration failure after accepted child execution leaves an actionable tracked state instead of only best-effort cleanup.
- [ ] Restart recovery can detect and resolve pending spawned runs without relying on a fully registered active-run record.
- [ ] Existing completion delivery, cleanup, and thread-bound session behavior keep their current semantics.
