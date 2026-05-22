# Pending final delivery recovery plan

Linked issue: I-16

## Problem

Pending final delivery is currently durable only as text and only replayed on heartbeat-triggered turns. A normal user follow-up can bypass a stored undelivered answer and start a new run, while media, TTS, file-only, or other non-text final payloads have no replayable state.

## Recommended change

1. Replace the text-only pending final marker with a typed payload state that can represent the final payloads the dispatcher is expected to deliver.
2. On a normal inbound turn, check for pending final delivery before starting a new agent run. Deliver it first when possible, or clearly surface a recovery notice when the payload is no longer retryable.
3. Preserve attempt count, last-attempt timestamp, and last-error details for both heartbeat and normal-turn retry attempts.
4. Keep send-policy-denied, hidden reasoning, and intentionally private message-tool-only finals out of replay state.
5. Clear pending state only after confirmed final delivery of the relevant payloads.

## Regression coverage

- Interrupted text final delivery is replayed before a normal follow-up continues.
- Interrupted heartbeat final delivery keeps the existing ack-stripping behavior.
- Interrupted media or TTS final delivery is either retried from typed state or surfaced with an explicit unretryable recovery message.
- Successful final dispatch clears the pending state; failed dispatch preserves it with updated attempt metadata.
- Message-tool-only and send-policy-denied finals are not persisted for replay.
