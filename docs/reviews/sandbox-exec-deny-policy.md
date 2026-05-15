# Sandbox exec deny policy

## Summary

**Context:** OpenClaw resolves the effective exec host and policy before running commands, and sandbox execution defaults to `security: "deny"` when no stricter config is provided.

**Problem:** The node and gateway exec paths pass through approval/allowlist enforcement, but sandbox execution can fall through to process execution after resolving the effective policy.

**Impact:** Maintainers can configure or rely on a deny policy for sandboxed agent runs while the runtime still starts the command.

**Recommendation:** Enforce the same effective deny/approval floor before sandbox-backed `runExecProcess` calls, then cover the default-deny sandbox path with a regression test.

## Evidence

- [Exec policy resolution and run path](https://github.com/cyharyanto/openclaw/blob/8046b5e4621b1f797ed6cbcc6f384af299b3cc8c/src/agents/bash-tools.exec.ts#L1397-L1632)
- [Sandbox default-deny test](https://github.com/cyharyanto/openclaw/blob/8046b5e4621b1f797ed6cbcc6f384af299b3cc8c/src/agents/exec-defaults.test.ts#L101-L115)

## What I Found

The exec tool resolves sandbox execution to `security: "deny"` by default. Node execution returns through the node host command path, and gateway execution calls the gateway allowlist/approval path. Sandbox execution does not have an equivalent enforcement branch before the process runner.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Reject sandbox execution when the resolved policy is `deny`, before script preflight/process launch. | Smallest fix; matches current default semantics. | Does not introduce interactive approvals for sandbox. |
| B | Route sandbox through a shared approval helper parallel to gateway/node. | Future-proofs richer sandbox approvals. | Larger refactor; more behavior to validate. |

## Recommended Plan

1. Add a pre-execution guard for sandbox host when resolved `security` is `deny`.
2. Decide whether sandbox should support `allowlist` or only `deny`/`full` in this pass; if `allowlist` is supported, share or mirror existing command analysis.
3. Add a regression test proving auto+sandbox default-deny rejects before process execution.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Sandbox exec cannot launch when the effective policy is deny.
- [ ] The regression test covers the default sandbox policy, not only explicit deny.
