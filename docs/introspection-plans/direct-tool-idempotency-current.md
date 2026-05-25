# Direct tool idempotency contract

## Summary

**Context:** `/tools/invoke` and RPC `tools.invoke` let clients call configured tools with a top-level `idempotencyKey`.

**Problem:** The invocation path uses that key to label the synthetic tool call, but it does not persist a replay result or forward the key into side-effecting tools such as message delivery.

**Impact:** A retry after a network timeout can repeat the side effect even when the client reuses the same idempotency key.

**Recommendation:** Treat direct tool idempotency as a real replay boundary for side-effecting actions, not only as a tool-call identifier.

## Evidence

- The direct invoke path constructs `toolCallId` from the top-level idempotency key.
- Message send execution does not receive that key from the direct invoke path.
- Gateway message delivery generates a fresh idempotency key when none is supplied, so the direct invoke key cannot dedupe delivery retries.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Forward the top-level idempotency key into tools with existing idempotent parameters | Smallest change for message/poll/gateway-backed actions | Needs a per-tool support map and tests |
| B | Add a direct-invoke replay cache keyed by tool, session, args, and idempotency key | Covers all tools uniformly at the API boundary | Needs persistence/expiry policy and careful result storage |
| C | Require tools to declare idempotency support and reject keys for unsupported tools | Honest contract and avoids false safety | Less convenient until tools opt in |

## Recommended Plan

1. Start with a support map for known side-effect tools that already have idempotency-capable downstream calls.
2. Forward the top-level key into those tool args or typed runner inputs before execution.
3. For unsupported side-effect tools, return an actionable unsupported-idempotency error instead of accepting a misleading key.
4. Add retry tests proving two identical direct invocations with the same key cause one message delivery or one cached response.
5. Decide whether Gateway restarts require a durable replay store; if not, document the process-lifetime boundary explicitly in the API contract.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Reusing the same top-level idempotency key for a supported side-effecting direct tool call does not repeat the side effect.
- [ ] Unsupported idempotency requests fail clearly instead of implying replay safety.
- [ ] Tests cover at least the message delivery retry path.
