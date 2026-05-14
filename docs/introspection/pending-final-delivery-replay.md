# Pending final delivery replay

## Summary

**Context:** OpenClaw captures final agent replies before channel dispatch so an interrupted delivery can be recovered instead of losing a completed answer.

**Problem:** The pending delivery record stores only text, and the normal next-message ingress path does not directly replay pending replies for non-heartbeat messages.

**Impact:** A restart or crash after answer generation but before delivery confirmation can leave users without the completed reply, and media-rich replies cannot be reconstructed from the pending record.

**Recommendation:** Replace the text-only marker with a replayable delivery envelope and drain it through the next safe ingress path before processing new user intent.

## Evidence

- [Pending text builder](https://github.com/cyharyanto/openclaw/blob/main/src/auto-reply/reply/agent-runner.ts#L919-L924) keeps only text fields.
- [Pending write](https://github.com/cyharyanto/openclaw/blob/main/src/auto-reply/reply/agent-runner.ts#L2086-L2116) records pending final delivery before dispatch.
- [Inbound pending check](https://github.com/cyharyanto/openclaw/blob/main/src/auto-reply/reply/get-reply.ts#L390-L452) directly returns the pending reply only for heartbeat runs.
- [Dispatch clear](https://github.com/cyharyanto/openclaw/blob/main/src/auto-reply/reply/dispatch-from-config.ts#L1584-L1588) clears the pending marker after final delivery succeeds.

## What I Found

The runtime has the right high-level shape: capture before dispatch and clear after success. The remaining gap is that the captured state is not a full delivery intent. It loses non-text payload fields and is not reliably drained when a regular user message is the next inbound event.

There is separate main-session restart recovery that can mention the pending text during resume, so the issue is not “no recovery exists.” The concrete issue is incomplete replay semantics for normal inbound delivery and non-text payloads.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Extend the session entry to store a minimal final-delivery envelope with text, media references, metadata needed for routing/threading, and suppression policy. | Keeps the existing session-store recovery model and fixes text-only loss. | Needs careful migration and redaction/suppression rules. |
| B | Convert pending final delivery into an outbound delivery-queue entry and store only its intent id on the session. | Reuses delivery idempotency and retry machinery. | Larger refactor and requires a bridge from reply dispatch into outbound queue semantics. |
| C | Keep text-only storage but replay it for normal user messages before processing new input. | Smallest change. | Still loses media/presentation payloads and risks baking in the partial envelope. |

## Recommended Plan

1. Choose between a session-entry envelope and outbound-queue intent; prefer the option that already has idempotent channel delivery support for the target deployment paths.
2. Preserve only replay-safe fields: reply text, media references that remain valid, target/thread routing, source-suppression mode, and enough idempotency to avoid duplicate sends.
3. On normal user-message ingress, drain a pending final delivery before processing new user intent, or explicitly surface that recovery requires operator action when replay is unsafe.
4. Keep heartbeat-specific trimming behavior for heartbeat acknowledgements, but do not let it be the only direct replay path.
5. Add regression tests for text, media-only/media-rich, suppressed-source, heartbeat-ack, and next-user-message replay cases.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Recommended option is clear.
- [ ] Engineer can start without re-reading the review notes.
