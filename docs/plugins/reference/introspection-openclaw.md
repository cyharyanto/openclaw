---
summary: "Export OpenClaw assistant lifecycle spans to Introspection."
read_when:
  - You are installing, configuring, or auditing the Introspection OpenClaw plugin
  - You need the token, allowlist, or conversation-access gates for assistant telemetry
title: "Introspection OpenClaw plugin"
---

# Introspection OpenClaw plugin

The Introspection OpenClaw plugin exports OpenTelemetry GenAI spans for assistant lifecycle hooks (`llm_input`, `llm_output`, tool calls, and `agent_end`). It uses OpenClaw's stable `sessionKey` as `gen_ai.conversation.id` and the active `agentId` as `gen_ai.agent.name`.

## Distribution

- Package: `@openclaw/introspection-openclaw`
- Install route: npm; ClawHub: `clawhub:@openclaw/introspection-openclaw`

## Enable the bundled extension

Set an Introspection write token either in the plugin config or with `INTROSPECTION_TOKEN`:

```jsonc
{
  "plugins": {
    "allow": ["introspection-openclaw"],
    "entries": {
      "introspection-openclaw": {
        "enabled": true,
        "config": {
          "token": "<introspection-write-token>",
          "baseUrl": "https://otel.introspection.dev",
          "serviceName": "openclaw-agent",
          "captureMessageContent": true,
          "captureToolInput": true,
          "captureToolOutput": true,
          "maxCaptureLength": 2048
        }
      }
    }
  }
}
```

If `plugins.allow` is restrictive, include `introspection-openclaw`; otherwise OpenClaw will not load it. Restart the gateway or CLI process after changing plugin config.

## Linked or non-bundled installs

Bundled OpenClaw extensions can access conversation lifecycle hooks directly. If you link or install this plugin as a non-bundled extension, explicitly allow conversation-content hooks:

```jsonc
{
  "plugins": {
    "entries": {
      "introspection-openclaw": {
        "enabled": true,
        "hooks": { "allowConversationAccess": true },
        "config": { "token": "<introspection-write-token>" }
      }
    }
  }
}
```

Without that gate, hooks such as `llm_input`, `llm_output`, `before_tool_call`, `tool_result_persist`, and `agent_end` may not deliver the conversation data needed for GenAI spans.
