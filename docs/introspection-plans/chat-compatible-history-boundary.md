# Chat-compatible history boundary

## Summary

**Context:** Chat Completions clients normally send a full `messages` array because the upstream API is stateless.

**Problem:** OpenClaw converts that full array into one new prompt and sends it through the normal durable session path.

**Impact:** Stable OpenClaw sessions can accumulate repeated copies of previous user, assistant, and tool messages, increasing context bloat and stale-answer risk.

**Recommendation:** Treat client-supplied Chat history as replay context, not as a new durable user turn.

## Evidence

- [Chat prompt builder](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/openai-http.ts#L586-L660)
- [Chat request dispatch](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/openai-http.ts#L850-L930)
- [Stable session key when user/session is present](https://github.com/cyharyanto/openclaw/blob/main/src/gateway/http-utils.ts#L130-L138)

## What I Found

The Chat compatibility handler renders every historical message into one prompt. When a client supplies `user` or `x-openclaw-session-key`, that prompt enters a stable OpenClaw session, so the durable transcript can contain repeated full-history snapshots rather than only the active turn.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Keep Chat compatibility stateless unless `x-openclaw-session-key` is explicitly provided. | Matches upstream Chat expectations and avoids duplicate durable history by default. | Some existing users may rely on `user` for continuity. |
| B | Continue using stable sessions, but pass historical messages as runtime-only context and persist only the active user turn. | Preserves OpenClaw continuity while avoiding replay bloat. | Requires careful transcript and tool-result pairing handling. |
| C | Detect repeated full-history snapshots and suppress persistence for already-seen content. | Least disruptive to session routing. | More heuristic and harder to reason about. |

## Recommended Plan

1. Implement option B for clients with stable sessions: split parsed Chat input into historical replay context and active turn.
2. Present historical replay to the model without appending it as a new durable user message.
3. Persist only the active user message and assistant result for the current turn.
4. Add a regression test with two Chat requests where the second request includes the first request's messages, and assert the session file does not duplicate the first turn inside the second user prompt.

## Acceptance Criteria

- [ ] Chat-compatible full-history clients do not cause repeated durable history snapshots.
- [ ] Existing session-key continuity still works for active turns.
- [ ] Tool-call and tool-result context remains intelligible to the model.
- [ ] The behavior is covered by a focused compatibility test.
