---
title: Introspection OpenClaw
summary: "Export OpenClaw agent conversations as Introspection GenAI telemetry."
---

# Introspection OpenClaw

Use `introspection-openclaw` when you want OpenClaw agent runs exported to Introspection with GenAI semantic convention spans.

- Package: `@openclaw/introspection-openclaw`
- Install route: npm; ClawHub: `clawhub:@openclaw/introspection-openclaw`
- Plugin id: `introspection-openclaw`

## Configuration

Set `INTROSPECTION_TOKEN` or configure `plugins.entries.introspection-openclaw.config.token`. Optional settings are `baseUrl`, `serviceName`, `captureMessageContent`, `captureToolInput`, `captureToolOutput`, and `maxCaptureLength`.

The bundled plugin manifest allows conversation hooks by default so it can receive `before_agent_start`, `llm_input`, `llm_output`, `before_tool_call`, `tool_result_persist`, and `agent_end`. Set `plugins.entries.introspection-openclaw.hooks.allowConversationAccess=false` to disable raw conversation access. If installed as an unbundled external plugin in a locked-down configuration, also include the plugin in `plugins.allow` and keep `plugins.entries.introspection-openclaw.hooks.allowConversationAccess=true`.

## Gateway coverage

OpenAI-compatible `/v1/chat/completions` and `/v1/responses` traffic is covered when it is routed into an OpenClaw agent session: the gateway resolves an OpenClaw `sessionKey`, builds an agent command with `agentCommandFromIngress`, and then emits the same session lifecycle hooks consumed by this plugin. Responses API `previous_response_id` continuity reuses the resolved session key, so follow-up turns keep the same `gen_ai.conversation.id` as long as the OpenClaw session is continued.

Embedding-only endpoints such as `/v1/embeddings` are intentionally outside this GenAI conversation plugin.
