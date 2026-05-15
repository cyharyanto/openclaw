# Realtime voice consults should be idempotent by tool call

## Summary

The realtime consult handler receives a provider/browser tool call ID but appends a random UUID to the chat idempotency key, so repeated same-call requests are treated as new agent work.

## Evidence

- `talk.client.toolCall` accepts `callId` and forwards it to the consult starter.
- The consult starter builds `talk-${callId}-${randomUUID()}` before `chat.send`.
- Gateway relay tracks active agent runs by returned run ID, not by the originating tool call ID.

## Implementation summary

Make realtime consult delegation replay-safe by deriving stable keys from the session and tool call, and by remembering in-flight/completed calls long enough to answer repeats.

## Changes to make

- Include session identity in the consult request context for both client-owned and Gateway relay realtime sessions.
- Derive `chat.send` idempotency keys from the realtime session ID plus call ID rather than a random UUID.
- Store a small per-session map from call ID to run ID/result state for in-flight calls.
- Return the original run ID when the same call ID is submitted again.
- Clear the per-session call map when the realtime session closes or expires.

## Verification

- Add a handler test that submits the same `callId` twice and asserts only one delegated `chat.send` starts.
- Add a Gateway relay test that repeated tool-call handling reuses the original run ID and still aborts it on relay close.

## Acceptance Criteria

- [ ] Same realtime session + same call ID maps to one agent run.
- [ ] Different sessions with the same provider call ID remain isolated.
- [ ] Session cleanup releases remembered call IDs.
