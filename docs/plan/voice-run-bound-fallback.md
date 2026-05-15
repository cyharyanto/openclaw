# Native Talk fallback should stay bound to the voice run

## Summary

Native Talk clients correctly wait for run-specific chat events first, but their history fallback selects the newest assistant message in the session after the voice turn started. That can speak an unrelated response when another client writes to the same session during an event delay.

## Evidence

- macOS falls back from run-specific event waiting to `chatHistory` and returns the latest assistant message after the start timestamp.
- iOS and Android follow the same pattern through `fetchLatestAssistantText`.
- The fallback code has the run ID available before polling history but does not use it to filter candidate messages.

## Implementation summary

Make native fallback selection preserve run provenance instead of relying only on timestamps and session key.

## Changes to make

- Prefer a history or message API that can return run-linked assistant messages, if one already exists.
- If history does not expose run IDs, extend the Gateway message shape or add a targeted lookup so Talk clients can request the assistant output for a run.
- In macOS, iOS, and Android fallback code, reject assistant messages that cannot be tied to the run the voice turn started.
- Preserve the current timeout behavior, but fail closed with a clear no-reply state rather than speaking an unbound message.

## Verification

- Add native manager tests or shared parser tests with two assistant messages after the start timestamp, only one tied to the voice run.
- Add a Gateway/API test if run-linked history fields or lookup behavior are changed.

## Acceptance Criteria

- [ ] Fallback can recover the assistant text for the voice run when events are missed.
- [ ] Fallback does not speak another client’s concurrent assistant message.
- [ ] Missing provenance produces a no-reply/retry state rather than unbound speech.
