# Verified cron webhook delivery

## Summary

**Context:** Gateway cron jobs can notify external systems through webhooks after runs finish or fail.

**Problem:** Webhook sends are launched asynchronously, response status is not checked, and delivery results cannot update run state.

**Impact:** A cron run can appear complete even when the receiver returned an error, with no durable attempt record for retry or reconciliation.

**Recommendation:** Make webhook delivery an explicit, status-checked delivery attempt with a durable idempotency key and recovery path.

## Evidence

- [webhook posting releases the response without checking status](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/server-cron-notifications.ts#L78-L103)
- [finished webhooks are launched as unawaited tasks](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/server-cron-notifications.ts#L240-L252)
- [failure-destination webhooks are also unawaited](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/server-cron-notifications.ts#L294-L307)
- Linked issue: https://platform.introspection.dev/p/open-claw/issues/019e2a65-11b2-764c-9d51-f1230ebd4dc5

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Await webhook delivery before final run logging and record success/failure. | Directly aligns run status with delivery outcome. | Can extend run completion latency. |
| B | Enqueue webhook delivery attempts with durable status and retry. | Best recovery story and avoids blocking cron completion. | Requires a small delivery queue/store. |
| C | Keep fire-and-forget but mark delivery as best-effort and never complete. | Minimal implementation. | Does not solve recovery or operator trust. |

## Recommended Plan

1. Check response status and treat non-2xx responses as failed delivery attempts.
2. Add a stable idempotency key per job/run/notification target and include it in headers/persisted attempts.
3. Persist delivery attempt status so run history can distinguish cron execution success from notification delivery success.
4. Add retry or manual replay for failed attempts, with SSRF-blocked destinations remaining terminal failures.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] HTTP error statuses are surfaced as delivery failures.
- [ ] Delivery attempts are durable and idempotent.
- [ ] Operators can retry or reconcile failed webhook delivery.
