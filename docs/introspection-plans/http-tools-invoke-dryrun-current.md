# HTTP direct tool dry-run contract

## Summary

**Context:** `/tools/invoke` is the HTTP surface for invoking configured Gateway tools directly.

**Problem:** The HTTP input shape accepts a top-level `dryRun` flag, but the shared invocation path does not read it before executing the selected tool. Tool-specific dry-run behavior only works when the flag is placed inside the tool arguments or passed as a typed runner input.

**Impact:** A client can request what looks like a preview and still trigger a real side effect, such as sending a channel message.

**Recommendation:** Fail closed first: reject top-level `dryRun: true` for tools that do not explicitly support preview semantics, then add per-tool propagation where a true dry-run path exists.

## Evidence

- The direct invocation input includes `dryRun` alongside `name`, `args`, `sessionKey`, `agentId`, and `idempotencyKey`.
- The shared invoke path builds a tool call id, merges `action` into `args`, runs the before-tool hook, and executes the tool without reading top-level `dryRun`.
- Message actions can honor dry-run when it is provided as runner input or tool-specific args, but that value is not populated from top-level HTTP input.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Reject top-level `dryRun: true` unless the selected tool declares support | Small, fail-closed, avoids fake preview semantics | Requires a support marker or allowlist |
| B | Always merge top-level `dryRun` into tool args | Simple for tools that already read `args.dryRun` | Risky for tools that treat unknown args loosely or ignore them |
| C | Add invoke-level preview wrappers per side-effect tool | Strongest UX for direct clients | Larger implementation and needs per-tool ownership |

## Recommended Plan

1. Add a direct-invoke dry-run support map for known tools that can safely preview.
2. If top-level `dryRun` is true and the selected tool is not in that map, return a typed invalid-request error before hooks or execution.
3. For supported tools, propagate the flag through the typed path the tool already honors.
4. Add HTTP tests for `message` proving top-level dry-run does not send, or is rejected before execution if preview support is not implemented yet.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Top-level HTTP `dryRun: true` can no longer execute a real side effect silently.
- [ ] Unsupported dry-runs fail before tool execution with an actionable error.
- [ ] Supported dry-runs use the same preview path as tool-specific dry-run arguments.
