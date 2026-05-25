# Pending final reply replay plan

## Problem

Interrupted final delivery is persisted as text-only pending state and is replayed only when a heartbeat turn arrives. A normal user follow-up can start new work while the previous final answer remains pending, and non-text final payloads do not have a typed replay contract.

## Recommended change

- Replace the text-only pending final marker with a typed final-payload replay record that can represent text, media, presentation, delivery preferences, and channel data.
- Check for pending final delivery before a normal follow-up proceeds, not only during heartbeat handling.
- Record replay attempts, last error, and created/updated timestamps so repeated failures remain recoverable and visible.
- Clear pending final state only after the final payload is durably queued or delivered.

## Acceptance checks

- A normal follow-up first retries a pending final answer and does not silently bury it behind new work.
- Text, media-only, and rich final payloads can be replayed from persisted state.
- Failed replay preserves pending state with attempt metadata.
- Successful replay clears the pending state without duplicating later final replies.
