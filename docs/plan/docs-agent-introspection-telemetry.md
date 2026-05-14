# Docs Agent Introspection telemetry

## Issue

The Docs Agent currently runs `openai/codex-action` without Codex telemetry export configured, so model, tool, and session spans are only observable through transient GitHub Actions logs.

Related Introspection issue: https://platform.introspection.dev/p/open-claw/issues/019e2549-fa43-7514-bcb2-369f4d3add8c

## Recommended implementation

Add a pre-Codex workflow step in `.github/workflows/docs-agent.yml` that creates a stable Codex home at `${{ runner.temp }}/docs-agent-codex-home`, writes `config.toml`, and passes that directory to `openai/codex-action` via its `codex-home` input.

The Codex config should:

- skip cleanly when `INTROSPECTION_TOKEN` is not configured;
- set `[otel]` with `environment = "github-actions"`, `log_user_prompt = false`, and `metrics_exporter = "none"`;
- configure `[otel.trace_exporter]` for OTLP/HTTP binary export to the Introspection traces endpoint with bearer auth;
- attach stable span attributes including `service.name = "openclaw-docs-agent"`, `gen_ai.agent.name = "openclaw-docs-agent"`, and `gen_ai.conversation.id = "github-run-${GITHUB_RUN_ID}"`;
- include GitHub run metadata attributes such as workflow, run ID, run attempt, repository, ref, and SHA.

## Verification notes

- Codex source documents OTEL settings through `trace_exporter`, `metrics_exporter`, `span_attributes`, and `log_user_prompt` in `config.toml`.
- `openai/codex-action` resolves the `codex-home` input, exports it as `CODEX_HOME`, and prepends its model-provider proxy settings to any existing `config.toml`, preserving caller-provided OTEL configuration.
- The hosted action is a black-box process, so Codex's native OTEL exporter is the available instrumentation boundary for this workflow. Direct Introspection SDK span-processor wiring would require replacing `openai/codex-action` or the action exposing a supported SDK hook.

## Acceptance criteria

- Docs Agent Codex runs export spans to Introspection when `INTROSPECTION_TOKEN` is configured.
- Runs are queryable by `openclaw-docs-agent` as both service and agent name.
- Each GitHub Actions run has a stable conversation ID based on `GITHUB_RUN_ID`.
- The workflow still runs without telemetry when the token secret is absent.
