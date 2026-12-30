/**
 * Observability & PII Scrubbing Hook (Matrix item `o3`).
 * - Configures Sentry-compatible & OpenTelemetry (`@fastify/otel`) env hooks.
 * - Enforces `sendDefaultPii: false` and scrubs emails, phones, DOBs, tokens, and chat text
 *   before any telemetry event leaves the API process.
 */

const PII_KEYS = new Set([
  'email', 'phone', 'contact', 'dob', 'tob', 'birthPlace', 'pan', 'panNumber',
  'authorization', 'cookie', 'idToken', 'accessToken', 'message', 'note', 'body',
]);

export function scrubPii(input: unknown): unknown {
  if (typeof input === 'string') {
    return input
      .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[REDACTED_EMAIL]')
      .replace(/\b(?:\+?91[\s-]?)?[6-9]\d{9}\b/g, '[REDACTED_PHONE]')
      .replace(/\b\d{4}-\d{2}-\d{2}\b/g, '[REDACTED_DOB]');
  }
  if (Array.isArray(input)) return input.map(scrubPii);
  if (input && typeof input === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      out[k] = PII_KEYS.has(k) ? '[REDACTED]' : scrubPii(v);
    }
    return out;
  }
  return input;
}

export function getObservabilityConfig() {
  const sentryDsn = process.env.SENTRY_DSN || '';
  const otelEndpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT || '';
  return {
    sendDefaultPii: false as const,
    sentryEnabled: Boolean(sentryDsn),
    otelEnabled: Boolean(otelEndpoint),
    mode: sentryDsn || otelEndpoint ? 'live' : 'mock',
    serviceName: 'rks-astro-api',
  };
}
