# Voice response fallback plan

## Summary

**Context:** The live call path should give callers an understandable outcome when the model or TTS layer fails.

**Problem:** Response generation errors, empty outputs, and TTS playback failures currently log or return without caller-facing recovery.

**Impact:** A caller can be left in silence during a live call.

**Recommendation:** Add a bounded fallback policy that handles generation and playback failures explicitly.

## Evidence

Related issue: https://platform.introspection.dev/p/open-agent/issues/019e2dfc-e7a9-70c1-80a8-c20dd60cac98

## Recommended Plan

1. Add configurable fallback speech text with a safe default such as a brief apology and retry prompt.
2. Check the result of speech playback and branch on failure instead of ignoring it.
3. For generation errors or null output, choose one bounded recovery: retry once, speak fallback, hand off, or end the call depending on configured mode.
4. Add tests for generation error, null output, and TTS failure to prove the call does not silently stall.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Generation and TTS failures have an explicit caller-facing or call-ending outcome.
- [ ] Tests cover all new recovery branches.
