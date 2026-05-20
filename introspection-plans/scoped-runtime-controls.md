# Shared agent entrypoint accepts privileged raw-turn controls

## Summary

**Context:** The gateway `agent` method is the common entrypoint for ordinary assistant turns and several backend/runtime paths.

**Problem:** The public method shape accepts raw prompt and privileged turn controls, including raw prompt mode, model-run mode, bootstrap run kind, internal events, and input provenance.

**Impact:** A write-scoped integration can invoke a turn with semantics that differ from the standard assistant scaffold, making caller authority and run behavior harder to reason about.

**Recommendation:** Split public turn parameters from backend-only runtime controls, or reject privileged raw/scaffolding fields unless the caller is a trusted backend path.

## Evidence

- The agent request schema accepts `modelRun`, `promptMode`, `bootstrapContextRunKind`, `internalEvents`, and `inputProvenance` on the shared method.
- The gateway scope map includes `agent` under ordinary write scope.
- The handler gates provider/model overrides, reset, and exec-approval follow-up IDs, but raw/scaffolding fields pass through to the runner.
- `promptMode="none"` is treated as a raw run and disables normal context-engine participation.

Related: Introspection issue 3.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Reject raw/scaffolding fields unless the caller is backend-mode or otherwise trusted. | Smallest control-surface fix; preserves current public API for normal turns. | Needs an allowlist for legitimate internal callers. |
| B | Add a separate internal gateway method for backend/subagent/cron/model-probe turn controls. | Clean public/internal contract split. | Larger migration across internal callers. |
| C | Keep one method but require a structured `runtimeControl` envelope signed by backend callers. | Auditable and extensible. | More implementation complexity than the immediate risk likely needs. |

## Recommended Plan

1. Inventory current legitimate callers for raw prompt mode, model-run mode, bootstrap run kind, internal events, and input provenance.
2. Add a shared predicate for trusted backend turn controls and reject those fields for ordinary write-scoped callers.
3. Move any public-safe fields into explicit normal-turn names and keep privileged fields behind backend-only checks.
4. Add gateway handler tests proving write-scoped callers cannot set raw/scaffolding controls while backend/internal callers still can.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Ordinary write-scoped callers can still start normal assistant turns.
- [ ] Raw prompt/runtime controls are rejected or ignored for ordinary write-scoped callers.
- [ ] Internal backend/subagent/cron/model-probe paths keep their required behavior through an explicit trusted path.
