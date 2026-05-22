# Lane timeout authority plan

Linked issue: I-17

## Problem

Lane timeouts currently reject the waiting caller and allow queued work to run even though the timed-out task promise may still be executing. For agent turns, that means the old task can retain file, message, or session side-effect authority while later work starts in the same lane.

## Recommended change

1. Extend queued task execution with an abort or cancellation contract that lane timeouts can trigger.
2. Keep either the lane slot or a side-effect authority token held until timed-out work confirms shutdown or is explicitly invalidated.
3. Make side-effecting operations check the current lane generation or authority token before writing files, sending messages, or updating session state.
4. Track timed-out-but-live work separately so restart/drain readiness cannot report drained while old authority may still be active.
5. Reserve force-release behavior for explicit recovery paths that have already attempted abort/drain and record that stale completions will be ignored.

## Regression coverage

- A never-resolving first lane task cannot perform side effects after a timeout releases later work.
- A second task does not run with overlapping authority unless the first task has acknowledged abort or been generation-invalidated.
- Restart drain reports not drained while timed-out work can still run side-effecting callbacks.
- Late completion from an invalidated generation cannot resolve or mutate the newer task's state.
