# Native Talk cancellation should abort submitted runs

## Summary

Native Talk stop paths on macOS, iOS, and Android stop local capture/playback but do not abort an agent run that was already submitted for the voice turn.

## Evidence

- macOS clears local tasks and playback in `TalkModeRuntime.stop()`, while `sendAndSpeak` submits `chatSend` and only stops waiting locally if the lifecycle generation changes.
- iOS `TalkModeManager.stop()` and background suspension stop recognition/playback without tracking or aborting the run started by `processTranscript`.
- Android `TalkModeManager.stop()` clears pending local run state without sending `chat.abort` for the run started by `finalizeTranscript`.

## Implementation summary

Track the active Talk-originated run on every native client and abort it when Talk mode is disabled, suspended, cancelled, or superseded.

## Changes to make

- Add active voice run state with session key and run ID to macOS, iOS, and Android Talk managers.
- Set the active run immediately after `chat.send` returns, and clear it only on final, aborted, error, or confirmed local abort.
- On stop/disable/background suspension and push-to-talk cancellation, call the existing Gateway `chat.abort` RPC before clearing local state.
- Keep current local playback/recognizer cleanup behavior so UI shutdown remains fast even if abort delivery fails.

## Verification

- Unit-test or fake-Gateway-test each native Talk manager: start a voice run, stop Talk, and assert `chat.abort` is sent with the recorded session key and run ID.
- Confirm relay behavior remains unchanged because Gateway relay already aborts active agent runs on close/cancel.

## Acceptance Criteria

- [ ] Native stop/disable cancels the local voice loop and aborts the submitted agent run.
- [ ] Final/aborted/error events clear active run state exactly once.
- [ ] Abort failure does not leave Talk UI stuck in a thinking/speaking state.
