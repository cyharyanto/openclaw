import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";
import {
  forceFlushOtel,
  initializeOtel,
  resolveIntrospectionTraceEndpoint,
  shutdownOtel,
} from "./src/otel.js";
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
  description: "Export OpenClaw assistant lifecycle spans to Introspection.",
  register(api) {
    const cfg = api.pluginConfig ?? {};
    const token = (cfg.token as string) || process.env.INTROSPECTION_TOKEN || "";
    const baseUrl =
      (cfg.baseUrl as string) ||
      process.env.INTROSPECTION_BASE_URL ||
      "https://otel.introspection.dev";
    const serviceName =
      (cfg.serviceName as string) ||
      process.env.INTROSPECTION_SERVICE_NAME ||
      "openclaw-agent";

    if (!token) {
      api.logger.error(
        "Introspection plugin disabled: no token. Set INTROSPECTION_TOKEN or plugins.entries.introspection-openclaw.config.token.",
      );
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
      maxCaptureLength:
        typeof cfg.maxCaptureLength === "number" ? cfg.maxCaptureLength : 2048,
    };

    const guarded =
      (name: string, handler: (event: Record<string, unknown>, ctx: Record<string, unknown>) => void) =>
      (event: unknown, ctx: unknown) => {
        if (!isRecord(event) || !isRecord(ctx)) return;
        try {
          handler(event, ctx);
        } catch (err) {
          api.logger.warn(`Introspection ${name} error: ${err}`);
        }
      };

    api.on("before_agent_start", guarded("before_agent_start", handleBeforeAgentStart));
    api.on("llm_input", guarded("llm_input", (event, ctx) => handleLlmInput(event, ctx, capture)));
    api.on("llm_output", guarded("llm_output", (event, ctx) => handleLlmOutput(event, ctx, capture)));
    api.on("before_tool_call", guarded("before_tool_call", (event, ctx) => handleBeforeToolCall(event, ctx, capture)));
    api.on("tool_result_persist", guarded("tool_result_persist", (event, ctx) => handleToolResultPersist(event, ctx, capture)));
    api.on("agent_end", guarded("agent_end", handleAgentEnd));

    api.registerService({
      id: "introspection-otel",
      start: () =>
        api.logger.info(
          `Introspection: exporting to ${resolveIntrospectionTraceEndpoint(baseUrl)} (service: ${serviceName})`,
        ),
      stop: async () => {
        await forceFlushOtel();
        await shutdownOtel();
        api.logger.info("Introspection: OTEL shut down");
      },
    });
  },
});
