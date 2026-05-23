# Message broadcast scoping plan

## Summary

**Context:** The message tool lets agents send and manage channel messages, including ordinary one-target replies and configured plugin actions.

**Problem:** When an agent receives the message tool, the broadcast action is exposed and enabled by default unless deployment config explicitly disables or narrows message actions.

**Impact:** A single mistaken model tool call can post generated content to multiple targets or across configured channels, making ordinary messaging mistakes much higher blast radius than a one-target send.

**Recommendation:** Make broadcast an explicit opt-in capability per agent/profile, or require a deterministic approval path before any model-initiated broadcast leaves the runtime.

## Evidence

- [Tool profiles](https://github.com/cyharyanto/openclaw/blob/main/src/agents/tool-catalog.ts#L323-L335) allow all tools under `full`, include `message` under `messaging`, and leave no-profile runs unrestricted.
- [Message action discovery](https://github.com/cyharyanto/openclaw/blob/main/src/agents/tools/message-tool.ts#L629-L632) includes `broadcast` whenever the full message action set is exposed.
- [Broadcast handling](https://github.com/cyharyanto/openclaw/blob/main/src/infra/outbound/message-action-runner.ts#L519-L539) treats broadcast as enabled unless `tools.message.broadcast.enabled=false` and can fan out across configured channels when the channel hint is omitted or set to `all`.

## What I Found

Per-send policies still run for individual sends inside broadcast, so this is not an unchecked bypass of all messaging controls. The remaining issue is blast-radius scoping: broadcast itself is a high-impact action but is not opt-in or approval-bound when the message tool is otherwise available.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Default `tools.message.broadcast.enabled` to false and require per-agent opt-in. | Simple least-privilege default; preserves existing action for deliberate deployments. | Potentially breaking for users relying on implicit broadcast. |
| B | Keep config default but remove broadcast from the model-facing schema unless `tools.message.actions.allow` includes it. | Makes exposure explicit without a separate flag. | Requires clear migration docs and may surprise full-profile users. |
| C | Require approval for broadcast unless the sender/session has an explicit trusted grant. | Safer for interactive operations and owners can still use it. | Adds approval complexity and may not help unattended cron agents. |

## Recommended Plan

1. Prefer option A or B for the default model-facing surface; choose C only for deployments that need broad interactive broadcast.
2. Keep ordinary `send`, `reply`, and one-target message actions available under the existing message tool profiles.
3. Add tests for no-profile, `full`, and `messaging` profile runs proving broadcast is absent or rejected unless explicitly enabled.
4. Add one migration note showing how an operator intentionally enables broadcast for a trusted agent.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Recommended option is clear.
- [ ] Engineer can start without re-reading all prior reviews.
