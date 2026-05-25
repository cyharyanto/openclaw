import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";
import { initializeOtel, shutdownOtel } from "./src/otel.js";
import {
  handleAgentEnd,
  handleBeforeAgentStart,
  handleBeforeToolCall,
  handleLlmInput,
  handleLlmOutput,
  handleToolResultPersist,
  type CaptureConfig,
} from "./src/hooks.js";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export default definePluginEntry({
  id: "introspection-openclaw",
  name: "Introspection OpenClaw",
  description: "Export OpenClaw agent conversations as GenAI telemetry to Introspection",
  register(api) {
    const cfg = api.pluginConfig;
    const token = (cfg.token as string | undefined) || process.env.INTROSPECTION_TOKEN || "";
    const baseUrl = (cfg.baseUrl as string | undefined) || process.env.INTROSPECTION_BASE_URL || "https://otel.introspection.dev";
    const serviceName = (cfg.serviceName as string | undefined) || process.env.INTROSPECTION_SERVICE_NAME || "openclaw-agent";

    if (!token) {
      api.logger.info("Introspection plugin disabled: set INTROSPECTION_TOKEN or plugins.entries.introspection-openclaw.config.token to enable GenAI export");
      return;
    }

    try {
      initializeOtel({ token, baseUrl, serviceName });
    } catch (err) {
      api.logger.error(`Introspection plugin init failed: ${err}`);
      return;
    }

    const capture: CaptureConfig = {
      captureMessageContent: cfg.captureMessageContent !== false,
      captureToolInput: cfg.captureToolInput !== false,
      captureToolOutput: cfg.captureToolOutput !== false,
      maxCaptureLength: typeof cfg.maxCaptureLength === "number" ? cfg.maxCaptureLength : 2048,
    };

    api.on("before_agent_start", (event, ctx) => { if (isRecord(event) && isRecord(ctx)) handleBeforeAgentStart(event, ctx); });
    api.on("llm_input", (event, ctx) => { if (isRecord(event) && isRecord(ctx)) handleLlmInput(event, ctx, capture); });
    api.on("llm_output", (event, ctx) => { if (isRecord(event) && isRecord(ctx)) handleLlmOutput(event, ctx, capture); });
    api.on("before_tool_call", (event, ctx) => { if (isRecord(event) && isRecord(ctx)) handleBeforeToolCall(event, ctx, capture); });
    api.on("tool_result_persist", (event, ctx) => { if (isRecord(event) && isRecord(ctx)) handleToolResultPersist(event, ctx, capture); });
    api.on("agent_end", (event, ctx) => { if (isRecord(event) && isRecord(ctx)) handleAgentEnd(event, ctx); });

    api.registerService({
      id: "introspection-openclaw-otel",
      start: () => api.logger.info(`Introspection: exporting to ${baseUrl} (service: ${serviceName})`),
      stop: async () => {
        await shutdownOtel();
        api.logger.info("Introspection: OTEL shut down");
      },
    });
  },
});
