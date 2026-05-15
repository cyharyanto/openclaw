# Voice TTS directive control plan

## Summary

**Context:** Telephony TTS can parse inline directives from assistant text before synthesizing speech.

**Problem:** Directive overrides are enabled by default and can replace the text spoken or change voice/model settings while the call transcript records the original assistant text.

**Impact:** The caller can hear speech that does not match the durable transcript.

**Recommendation:** Make directive overrides opt-in for the voice-call surface or persist the cleaned speech text whenever directives are allowed.

## Evidence

Related issue: https://platform.introspection.dev/p/open-agent/issues/019e2dfc-e9ae-769d-88e8-c5ded3b72dfa

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Disable all telephony TTS directives by default for voice calls | Strongest transcript/audio alignment | Existing directive users must opt in |
| B | Allow only trusted voice/style overrides by default, never hidden replacement text | Keeps limited customization | Still needs clear transcript semantics |
| C | Keep directives but persist the cleaned spoken text and applied overrides | Best auditability for opt-in deployments | More state schema work |

## Recommended Plan

1. Default voice-call directive overrides to disabled or at least disable hidden replacement text by default.
2. Add explicit config for deployments that need directives.
3. When directives are enabled, record the cleaned text actually synthesized and the applied override summary in call metadata.
4. Add tests for default rejection, explicit opt-in, and transcript/spoken-text alignment.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Hidden replacement speech is not enabled by default.
- [ ] Persisted call state can show what text was actually spoken when directives are allowed.
