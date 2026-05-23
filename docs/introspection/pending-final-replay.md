# Pending final reply replay plan

## Summary

**Context:** Final replies should remain recoverable if channel delivery is interrupted after the agent has already produced the answer.

**Problem:** The current recovery state is text-only and only replayed during heartbeat turns, so a normal user follow-up can start new work before the hidden answer is delivered.

**Impact:** Users can miss completed answers, and non-text final content such as media, files, or speech output can be lost instead of retried or clearly surfaced.

**Recommendation:** Replace the current pending text flag with a typed pending final payload contract and make normal turns resolve pending delivery before starting a new agent run.

## Evidence

- [Pending replay branch](https://github.com/cyharyanto/openclaw/blob/main/src/auto-reply/reply/get-reply.ts#L390-L456) only returns pending final content for heartbeat turns.
- [Pending capture](https://github.com/cyharyanto/openclaw/blob/main/src/auto-reply/reply/agent-runner.ts#L2086-L2116) stores a text-only replay field from reply payloads.
- [Successful dispatch cleanup](https://github.com/cyharyanto/openclaw/blob/main/src/auto-reply/reply/dispatch-from-config.ts#L332-L358) clears the text fields, but failed dispatch currently keeps the old state without a typed payload or normal-turn replay contract.

## What I Found

The previous delivery-recovery issue was closed, but the linked PR was a plan-only branch and was not merged. Current main still has the same recovery shape: pending delivery is captured as text and only actively replayed by heartbeat handling.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Store the full reply payload array, route metadata, and retry state as the pending final delivery contract. | Preserves text, media, presentation, and interactive payloads with one recovery path. | Requires careful migration from the existing text fields. |
| B | Keep text replay and add special fields for each non-text type. | Smaller local change. | Recreates branching logic and still risks partial recovery gaps. |
| C | Route all final sends through durable outbound intents and only use session pending state as an intent pointer. | Stronger long-term delivery semantics. | Larger design change and likely touches outbound queue ownership. |

## Recommended Plan

1. Implement option A as the near-term fix, with a migration path from existing pending text fields into a typed text payload.
2. On normal user turns, attempt or explicitly surface pending final delivery before running the new turn.
3. Persist last attempt time, attempt count, and last error for both heartbeat and normal-turn retries.
4. Preserve non-text final payloads where retryable, and fall back to a clear recovery notice when a payload type cannot be resent.
5. Add regression coverage for interrupted text final replies, media-only final replies, and normal follow-up arriving while pending delivery exists.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Recommended option is clear.
- [ ] Engineer can start without re-reading all prior reviews.
