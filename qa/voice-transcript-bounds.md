# Voice transcript bounds plan

## Summary

**Context:** Voice calls use prior transcript history to answer later turns and realtime consults.

**Problem:** Standard response generation and realtime consults pass the full stored transcript into model context without turn, character, or recency limits.

**Impact:** Long calls can slow or fail model calls and let stale caller-controlled text compete with the current request.

**Recommendation:** Add a shared call-history selection policy for standard and realtime paths.

## Evidence

Related issue: https://platform.introspection.dev/p/open-agent/issues/019e2dfc-e914-7301-a77d-da8243ad046c

## Recommended Plan

1. Create a helper that selects recent transcript turns under a configurable character budget.
2. Preserve the latest user turn exactly and keep enough assistant context for continuity.
3. For older history, either omit it or summarize it with clear separation from current caller input.
4. Use the helper in both the standard response prompt and realtime consult transcript mapping.
5. Add tests proving long transcripts are bounded and the latest caller request is retained.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Standard and realtime consult paths share bounded transcript selection.
- [ ] Tests cover long-history trimming and latest-turn preservation.
