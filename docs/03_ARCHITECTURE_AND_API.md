# 03 — System Architecture & API Contracts (v3.0)

```mermaid
flowchart LR
    Client["Web / Android / iOS\n(React + Vite + Capacitor 9)"] -->|HTTPS + JWT / SSE| API["Fastify API\n(Node.js 24+ TS)"]
    API --> PG[("PostgreSQL 16+\nParameterized SQL")]
    API --> Redis[("Redis 7+\nSemaphores & Cache")]
    API --> Astro["packages/astrology\n(MIT astronomy-engine)"]
    API --> Gemini["Gemini 3.5 Flash-Lite\n(Shared Prompt Cache)"]
    API --> Voice{"Hybrid Voice Router"}
    Voice -->|Indian Langs / Overflow| Sarvam["Sarvam Voice Agents\n(₹3.15/m Growth)"]
    Voice -->|US/UK English| Eleven["ElevenAgents\n(Burst OFF)"]
    API --> Pay["Razorpay / Bank Wire /\nApple & Play IAP"]
    API -->|Signed Webhook| N8N["n8n Cloud\n(Budget Alerts + 9AM Digest)"]
    N8N --> Email["AWS SES / Resend"]
    N8N --> WA["Meta WA Utility\n(₹0.115/msg)"]
    N8N --> TG["Telegram Bot"]
```

## Core REST / SSE API Endpoints

| Method & Path | Auth | Description |
| --- | --- | --- |
| `GET /health` | Public | Liveness & DB/Redis status |
| `GET /api/config/public` | Public | Brand config, locales, feature flags, tier pricing |
| `POST /api/auth/oauth` | Public | Google OAuth 2.0 / Sign in with Apple login + `device_id_hash` |
| `POST /api/auth/refresh` | Refresh JWT | Rotate access + refresh tokens |
| `POST /api/auth/onboarding` | User | 18+ gate + itemized DPDP consent capture |
| `DELETE /api/users/me` | User | Initiate account deletion (30-day purge, tax retention note) |
| `POST /api/public/delete-account` | Public | Web deletion request endpoint (email verification) |
| `GET /api/vault` · `POST /api/vault` | User | Family Vault CRUD (Sec 6 + Sec 9 `<18` checks + tier cap) |
| `POST /api/vault/compatibility` | User | Non-romantic compatibility insight between 2 saved profiles |
| `GET /api/panchang/today` | Public | Cached deterministic Panchang & static Rashifal |
| `GET /api/agents` | User | List active Astro & Executive Clarity personas |
| `POST /api/chat/stream` | User | SSE stream via Gemini 3.5 Flash-Lite + SEBI + Crisis pre-filter |
| `POST /api/chat/report` | User | Submit in-app AI safety report (`ai_safety_reports`) |
| `POST /api/voice/session` | Paid Tier | Hybrid Sarvam/ElevenAgents signed token broker (Redis cap) |
| `POST /api/voice/end` | User / HMAC | Reconcile seconds, deduct allowance, record budget spend |
| `GET /api/scholars` | User | List approved Master Scholars & disciplines |
| `POST /api/scholars/apply` | User | Invite-only scholar application + encrypted KYC + NDA |
| `POST /api/sessions/book` | User | Book S3 1:1 non-recorded video consultation (external billing) |
| `POST /api/billing/order` | User | Create Razorpay/Wire order or IAP verification payload |
| `POST /api/billing/verify-iap` | User | Verify Apple/Google receipt & upgrade tier entitlement |
| `POST /api/webhooks/razorpay` | HMAC | Idempotent payment capture -> invoice + entitlement + funnel log |
| `POST /api/dpdp/rights` | User | Create DPDP rights request (`access/correction/erasure/nomination/grievance`) |
| `GET /api/admin/dashboard` | Admin | Live Funnel metrics, EBITDA/PAT snapshot, alert state |
| `GET /api/admin/budget` · `PATCH /api/admin/budget/:key` | Admin | Inspect/update `budget_guardrails` caps |
| `POST /api/admin/budget/test-alert` | Admin | Dispatch test payload to signed `n8n` webhook |
| `GET /api/admin/margin-digest` | Cron/Admin | Daily 9:00 AM IST Revenue/AI/EBITDA/PAT summary |
| `PATCH /api/admin/config/:key` | Admin | Toggle `enable_stage4_retainer`, `enable_blueprint_pdf`, kill-switches |
| `GET /api/admin/safety-queue` | Admin | Review `ai_safety_reports` and `moderation_events` |
| `GET /api/admin/dpdp-requests` | DPO/Admin | Manage DPDP rights queue |
