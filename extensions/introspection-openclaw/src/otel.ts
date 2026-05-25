import type { Tracer } from "@opentelemetry/api";
import { IntrospectionSpanProcessor } from "@introspection-sdk/introspection-node";
import { BasicTracerProvider } from "@opentelemetry/sdk-trace-base";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { ATTR_SERVICE_NAME } from "@opentelemetry/semantic-conventions";

export interface OtelConfig {
  token: string;
  baseUrl: string;
  serviceName: string;
}

let provider: BasicTracerProvider | null = null;
let processor: IntrospectionSpanProcessor | null = null;

export function resolveIntrospectionTraceEndpoint(baseUrl: string): string {
  return baseUrl.endsWith("/v1/traces")
    ? baseUrl
    : `${baseUrl.replace(/\/$/, "")}/v1/traces`;
}

export function initializeOtel(config: OtelConfig): BasicTracerProvider {
  const resource = resourceFromAttributes({
    [ATTR_SERVICE_NAME]: config.serviceName,
  });

  processor = new IntrospectionSpanProcessor({
    token: config.token,
    serviceName: config.serviceName,
    advanced: { baseUrl: config.baseUrl },
  });

  provider = new BasicTracerProvider({
    resource,
    spanProcessors: [processor],
  });

  // Do NOT call provider.register() — keep local to avoid conflicts
  // with other OTEL pipelines (e.g. introspection-node diagnostics).

  return provider;
}

export function getTracer(): Tracer {
  if (!provider) {
    throw new Error("openclaw-introspection: OTEL not initialized");
  }
  return provider.getTracer(
    "@introspection-sdk/openclaw-introspection",
    "0.1.0",
  );
}

export function forceFlushOtel(): Promise<void> {
  if (provider) {
    return provider.forceFlush();
  }
  return Promise.resolve();
}

export async function shutdownOtel(): Promise<void> {
  if (provider) {
    const activeProvider = provider;
    provider = null;
    processor = null;
    await activeProvider.shutdown();
    return;
  }
  processor = null;
}
