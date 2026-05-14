# Approval-bound host execution

## Summary

**Context:** OpenClaw can run command tools on the host or in a configured sandbox.

**Problem:** When sandboxing is not active, host command execution falls back to full execution with approvals off.

**Impact:** A model-controlled command in an unsandboxed session can mutate the host without a confirmation or allowlist boundary.

**Recommendation:** Make host execution approval-bound by default outside sandbox, while preserving an explicit operator opt-in for trusted local automation.

## Evidence

- [Exec defaults](https://github.com/cyharyanto/openclaw/blob/8046b5e4621b1f797ed6cbcc6f384af299b3cc8c/src/agents/exec-defaults.ts#L116-L132) resolve unsandboxed host execution to `security=full` and `ask=off` when no stricter config is present.
- [Exec runtime](https://github.com/cyharyanto/openclaw/blob/8046b5e4621b1f797ed6cbcc6f384af299b3cc8c/src/agents/bash-tools.exec.ts#L1397-L1407) applies the same fallback at tool execution time.
- [Sandbox config](https://github.com/cyharyanto/openclaw/blob/8046b5e4621b1f797ed6cbcc6f384af299b3cc8c/src/agents/sandbox/config.ts#L245-L247) defaults sandbox mode to `off` unless configured.

Related Introspection issue: 019e25ea-fafb-750e-baea-01c0e13e7b2f.

## What I Found

The system has strong controls once sandboxing or exec approvals are configured, but the default unsandboxed path still gives the model broad host command authority. Existing config guards prevent the model from weakening protected exec settings, but they do not make the initial default safer.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Change unsandboxed default to `security=allowlist` and `ask=on-miss`. | Safer by default; preserves trusted allowlisted automation. | Potentially disruptive for existing users relying on frictionless local commands. |
| B | Keep runtime default but require first-run explicit config acknowledgement before enabling full/off host exec. | Lower breakage; makes the trust decision explicit. | More setup complexity and still permits broad authority after acknowledgement. |
| C | Default `host=auto` to fail closed when sandbox is unavailable unless host execution is explicitly configured. | Strongest safety posture. | Highest compatibility cost for local coding workflows. |

## Recommended Plan

1. Choose Option A unless compatibility feedback strongly favors Option B.
2. Add migration/release-note text explaining how trusted local operators can opt back into `security=full` and `ask=off`.
3. Update default resolution tests for unsandboxed host execution and add coverage that configured explicit full/off still works.
4. Run the focused exec defaults and exec tool policy test shards.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Recommended option is clear.
- [ ] Engineer can start without re-reading all review notes.
