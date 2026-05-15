# Long-wait prompt policy

## Summary

**Context:** The agent has both durable scheduling (`cron`) and process-oriented waiting (`exec`/`process`) tools. The system prompt should help the model choose between them.

**Problem:** The prompt lists cron for reminders, but the adjacent long-wait instruction still routes agents toward `exec` `yieldMs` or `process` polling without distinguishing durable future follow-ups from commands that are already running.

**Impact:** Reminder-style requests can become fragile wait loops that may not survive restarts and can occupy session/runtime resources.

**Recommendation:** Rewrite the tooling guidance so future follow-ups, reminders, and recurring work route to cron, while `exec`/`process` waits are reserved for commands started now and still running.

## Evidence

- [Current long-wait prompt rule](https://github.com/cyharyanto/openclaw/blob/8046b5e4621b1f797ed6cbcc6f384af299b3cc8c/src/agents/system-prompt.ts#L995-L997)
- [Cron tool summary in the prompt](https://github.com/cyharyanto/openclaw/blob/8046b5e4621b1f797ed6cbcc6f384af299b3cc8c/src/agents/system-prompt.ts#L720-L730)
- [Documented prompt policy](https://github.com/cyharyanto/openclaw/blob/8046b5e4621b1f797ed6cbcc6f384af299b3cc8c/docs/concepts/system-prompt.md#L80-L86)

## What I Found

This is not an absence of cron guidance overall. The issue is local ambiguity: a nearby “long waits” rule tells the agent to use process waits without the documented distinction between future follow-up work and already-running commands.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Split the prompt into two explicit rules: cron for future follow-ups/reminders; exec/process only for already-running commands. | Small, aligns prompt with docs. | Does not add deterministic routing. |
| B | Add a lightweight intent guard before exposing or describing process-wait guidance. | Stronger behavior shaping. | More code and prompt composition complexity. |

## Recommended Plan

1. Update the Tooling section to make the durable-vs-running distinction explicit.
2. Keep cron wording conditional on cron availability if the current prompt builder requires that.
3. Add prompt unit or snapshot coverage proving the long-wait text preserves the distinction.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Future follow-up/reminder wording points to cron when available.
- [ ] Process wait wording is scoped to commands that have already started and continue running.
- [ ] Prompt coverage prevents the two rules from drifting apart again.
