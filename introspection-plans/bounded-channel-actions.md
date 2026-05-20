# Supported channel message tools expose destructive actions by default

## Summary

**Context:** The assistant's `message` tool aggregates actions from configured channel plugins so the model can send and manage messages from the current run.

**Problem:** Supported plugins can expose destructive or moderating actions, such as edit, delete, pin, and unpin, whenever no message action allowlist is configured.

**Impact:** A normal assistant turn can alter shared channel history when the operator expected ordinary reply behavior only.

**Recommendation:** Make destructive message actions opt-in by default or require an approval/owner-only boundary for them, while keeping safe send/read/reaction behavior available.

## Evidence

- The outbound message policy permits all actions when `tools.message.actions.allow` is unset.
- The Slack action discovery exposes edit/delete when message actions are enabled and pin/unpin when pin actions are enabled; both gates default to enabled.

Related: Introspection issue 2.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Change the default action set to safe actions only, and require config allowlist entries for edit/delete/pin/unpin. | Small deterministic boundary; clear operator intent. | Existing deployments relying on those actions may need config migration notes. |
| B | Keep discovery unchanged but enforce approval or owner-only checks for destructive actions at execution time. | Preserves current tool discoverability. | Adds runtime branching and approval UX decisions per channel. |
| C | Add per-plugin safe defaults and let each channel decide which actions are ordinary. | Flexible for channel semantics. | Harder to reason about consistently across plugins. |

## Recommended Plan

1. Define a shared destructive action set for message tools, starting with edit, delete, pin, unpin, and broadcast-like actions when they affect shared spaces.
2. Default `tools.message.actions.allow` to safe actions unless a deployment explicitly enables destructive actions.
3. Add tests covering a Slack account with no allowlist, an explicit allowlist that enables destructive actions, and a channel without those actions.
4. Document the config knob and migration behavior for existing deployments.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Destructive supported channel actions are not available by default to ordinary assistant turns.
- [ ] Operators can intentionally re-enable them through a clear config or approval path.
- [ ] Tests cover the default-deny and opt-in paths.
