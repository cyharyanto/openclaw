import type { Agent } from "@earendil-works/pi-agent-core";
import { IntrospectionSpanProcessor } from "@introspection-sdk/introspection-node";
import {
  instrumentAgent,
  instrumentStream,
  type AgentInstrumentation,
  type AgentMeta,
} from "@introspection-sdk/introspection-pi";
import { trace, type Attributes } from "@opentelemetry/api";
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";

type InstrumentableAgent = Agent & { streamFn?: Agent["streamFn"] };

export type OpenClawAgentInstrumentation = {
  stop: () => void;
};

let provider: NodeTracerProvider | undefined;
let processor: IntrospectionSpanProcessor | undefined;

function optionalAttributes(entries: Array<[string, string | undefined]>): Attributes {
  return Object.fromEntries(entries.filter((entry): entry is [string, string] => entry[1] !== undefined));
}

function ensureProvider(): NodeTracerProvider | undefined {
  if (!process.env.INTROSPECTION_TOKEN) {
    return undefined;
  }
  if (!provider) {
    processor = new IntrospectionSpanProcessor({ serviceName: "openclaw-agent" });
    provider = new NodeTracerProvider({ spanProcessors: [processor] });
    provider.register();
  }
  return provider;
}

export function instrumentOpenClawAgentRun(params: {
  agent: InstrumentableAgent;
  conversationId: string;
  agentId: string;
  agentName?: string;
  runId?: string;
  sessionKey?: string;
  provider?: string;
  model?: string;
  trigger?: string;
}): OpenClawAgentInstrumentation | undefined {
  if (!ensureProvider() || !params.agent.streamFn) {
    return undefined;
  }

  const tracer = trace.getTracer("openclaw-agent");
  const meta: AgentMeta = {
    conversationId: params.conversationId,
    agentId: params.agentId,
    agentName: params.agentName ?? params.agentId,
  };

  params.agent.streamFn = instrumentStream(params.agent.streamFn, {
    tracer,
    meta,
    extraAttributes: () =>
      optionalAttributes([
        ["openclaw.agent.run_id", params.runId],
        ["openclaw.agent.session_key", params.sessionKey],
        ["openclaw.agent.trigger", params.trigger],
        ["openclaw.model.provider", params.provider],
        ["openclaw.model.id", params.model],
      ]),
  }) as Agent["streamFn"];

  const toolInstrumentation: AgentInstrumentation = instrumentAgent(params.agent as never, {
    tracer,
    meta,
  });

  return {
    stop: () => {
      toolInstrumentation.stop();
    },
  };
}

export async function flushOpenClawAgentInstrumentation(): Promise<void> {
  await processor?.forceFlush();
}
