import { IntrospectionSpanProcessor } from "@introspection-sdk/introspection-node";
import {
  instrumentAgent,
  instrumentStream,
  type AgentInstrumentation,
  type AgentMeta,
} from "@introspection-sdk/introspection-pi";
import { trace } from "@opentelemetry/api";
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";

type PiAgentLike = {
  streamFn?: unknown;
};

type IntrospectionPiRunInstrumentation = {
  stop: () => void;
};

let providerRegistered = false;

function hasIntrospectionToken(): boolean {
  return (
    typeof process.env.INTROSPECTION_TOKEN === "string" &&
    process.env.INTROSPECTION_TOKEN.length > 0
  );
}

function ensureIntrospectionProvider(): boolean {
  if (providerRegistered) {
    return true;
  }
  if (!hasIntrospectionToken()) {
    return false;
  }

  const processor = new IntrospectionSpanProcessor({
    serviceName: "openclaw-gateway",
  });
  const provider = new NodeTracerProvider({ spanProcessors: [processor] });
  provider.register();
  providerRegistered = true;
  return true;
}

export function instrumentIntrospectionPiRun(params: {
  agent: PiAgentLike;
  agentId: string;
  agentName?: string;
  conversationId: string;
}): IntrospectionPiRunInstrumentation | null {
  if (!ensureIntrospectionProvider() || typeof params.agent.streamFn !== "function") {
    return null;
  }

  const tracer = trace.getTracer("openclaw-gateway");
  const meta: AgentMeta = {
    conversationId: params.conversationId,
    agentId: params.agentId,
    agentName: params.agentName ?? params.agentId,
  };

  params.agent.streamFn = instrumentStream(params.agent.streamFn as never, {
    tracer,
    meta,
  });
  const toolInstrumentation: AgentInstrumentation = instrumentAgent(params.agent as never, {
    tracer,
    meta,
  });

  return {
    stop: () => toolInstrumentation.stop(),
  };
}
