# Lane timeout authority plan

## Problem

A lane task timeout rejects the queued command and lets later work start, but the original task can still continue unwinding. If that old task keeps file, session, or messaging authority, two turns can overlap side effects inside the same lane.

## Recommended change

- Treat timeout as an authority transition, not only as a rejected promise.
- Pass a cancellation or authority token through lane-owned work and tool execution checkpoints.
- Keep the lane held, or mark the old generation invalid for side effects, until timed-out work is stopped or fenced.
- Make reset/restart paths use the same authority fence so stale completions cannot mutate current state.

## Acceptance checks

- A never-resolving timed-out task cannot perform a later file, message, or session mutation after the lane admits new work.
- Late completion from an old lane generation is ignored or rejected at the mutation boundary.
- Restart/drain readiness does not report clean while unfenced timed-out work can still mutate state.
- Existing queue timeout behavior remains debuggable for callers.
