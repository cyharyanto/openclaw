# Raw prompt controls authority plan

## Summary

The gateway `agent` RPC accepts runtime-only prompt controls such as `modelRun`, `promptMode`, and `extraSystemPrompt`. These controls are useful for trusted compatibility and internal paths, but they should not be available to ordinary write-scoped clients because they can suppress the normal agent prompt and bootstrap context while leaving the run inside the same session/tool environment.

## Recommended fix

Add an explicit gateway-side authority check before dispatching an agent run:

- Allow raw prompt controls for backend/internal runtime handoff paths that already need them.
- Allow admin/operator-owner callers when the request is intentionally exercising a raw/provider probe path.
- Reject, or strip with a clear warning, these fields for ordinary write-scoped agent calls:
  - `modelRun: true`
  - `promptMode: "none"`
  - any non-default `promptMode` not set by a trusted runtime path
  - caller-supplied `extraSystemPrompt`

Prefer rejection for RPC clients so automation learns that the request is not a normal agent turn. If a compatibility surface needs stripping to preserve API behavior, keep that behavior inside the compatibility adapter rather than in the shared `agent` handler.

## Acceptance criteria

- Write-scoped WebSocket clients cannot remove the normal system prompt or inject extra system context through the shared `agent` method.
- Existing OpenAI-compatible and internal subagent/agent-to-agent flows keep their intended prompt shaping through trusted gateway paths.
- Tests cover admin allowed, backend/internal allowed, ordinary write-scoped rejected, and normal agent calls unaffected.
- The error message explains that raw prompt controls require a trusted runtime or admin caller.

## Suggested implementation steps

1. Add a small helper near the `agent` handler that detects raw prompt controls and resolves whether the caller is trusted for them.
2. Apply that helper before `isRawModelRun` behavior affects timestamping, provenance annotation, bootstrap context, or dispatch options.
3. Update gateway agent tests around raw model-run forwarding to assert the intended authority boundary.
4. Add a regression test proving an ordinary write-scoped caller cannot set `promptMode: "none"` or `extraSystemPrompt`.
