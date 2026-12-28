# Observability & SLO Guide — RKS Astro (v3.0)

**Company:** RKS Global AI Consulting Pvt. Ltd. (`Unit 124, 5th Floor, Gaur World Smart Street, Greater Noida West`)

## Service Level Objectives (Operational Targets)
| Metric | Target SLO | Alert Threshold |
| --- | --- | --- |
| API Availability | `>= 99.5%` | `5xx > 2%` over 5 min |
| Kundli Calculation (`astronomy-engine`) | `< 100ms` p95 | Measured local p95: **`1.04ms`** |
| AI Chat TTFT (SSE streaming) | `< 1.8s` | `> 2.5s` sustained |
| Android Crash Rate (Play Vitals) | `<= 1.09%` | Immediate rollout halt |
| Android ANR Rate (Play Vitals) | `<= 0.47%` | Immediate rollout halt |
| Voice Concurrency Semaphore | `< 90%` | Alert via `n8n` webhook |

## Telemetry & DPDP Privacy Rules
- Use `@fastify/otel` (never deprecated `@opentelemetry/instrumentation-fastify`); exclude `/healthz` and `/readyz`.
- Configure `@sentry/node` v10 and `@sentry/capacitor` with **`sendDefaultPii: false`**.
- `beforeSend` scrubber strips: `authorization`, `cookie`, `email`, `dob`, `tob`, `birth_place`, `message_text`, `pan`, and `reflection`.
- Trace sample rate `0.1` in prod (`10%`); disable Session Replay on private chat, Vault, and KYC screens.
- Use **Better Stack Free** (or Uptime Kuma) + **Grafana Cloud Free** routed into signed `n8n` alerts (`Email + WA Utility + Telegram`).
