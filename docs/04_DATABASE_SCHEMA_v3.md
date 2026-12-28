# 04 — Database Schema (PostgreSQL 16+ — v3.0)

Versioned migrations live in `db/migrations/001_initial_v3.sql`.

```mermaid
erDiagram
    users ||--o{ kundli_profiles : owns
    users ||--o{ user_devices : binds
    users ||--o{ chat_messages : sends
    users ||--o{ voice_sessions : starts
    users ||--o{ billing_orders : places
    users ||--o{ funnel_events : triggers
    users ||--o{ dpdp_consent_logs : records
    users ||--o{ dpdp_rights_requests : submits
    users ||--o| scholars : applies
    scholars ||--o{ scholar_sessions : hosts
    budget_guardrails ||--o{ budget_alert_logs : logs
```

## Table Summary & Retention Policy

| Table | Purpose | Retention / DPDP Behavior |
| --- | --- | --- |
| `tier_entitlements` | Dynamic stage quotas (`free`, `starter`, `pro`, `private_circle`) | System config |
| `users` | Identity (`google_uid`, `apple_sub`), role, active tier, quota counters, consent flags | Anonymized/deleted on erasure request (financial refs kept restricted) |
| `user_devices` | `device_id_hash` anti-farming binding for Stage 0 5-Q limit | Cascade on user delete |
| `kundli_profiles` | Family Vault profiles + `chart_jsonb` + Sec 6/9 consent timestamps | Cascade on user delete |
| `astro_agents` | AI Astro & Clarity personas (`agent_mode`, `voice_provider_pref`) | System config |
| `chat_messages` | Conversation history (`input_tokens`, `output_tokens`, `flagged`) | Cascade on user delete |
| `ai_safety_reports` | In-app Report/Flag records | 1 year minimum audit |
| `moderation_events` | SEBI blocks, crisis helpline triggers, cooldown events | 1 year minimum compliance |
| `voice_sessions` | Hybrid Sarvam/ElevenAgents session logs & cost tracking | 1 year minimum audit |
| `scholars` | Curated scholars, AES-256-GCM `pan_encrypted`, NDA timestamp | Restricted KYC archive |
| `astro_disciplines` & `scholar_disciplines` | Specialty tags | System config |
| `scholar_sessions` | 1:1 non-recorded S3 bookings, `50/50` split, anti-poaching flag | `ON DELETE RESTRICT` (Rule 8(3) / GST) |
| `scholar_payouts` | 7-day hold payout batches + Sec 393 TDS metadata | 8 years tax retention |
| `billing_orders` | Orders, sequential FY invoices (`RKS/26-27/xxxxx`), LUT flag | `ON DELETE RESTRICT` (tax law) |
| `funnel_events` | S0→S4 conversion attribution | Aggregated/anonymized after purge |
| `budget_guardrails` | 6 monthly spending caps, alert levels, auto-action modes | System config |
| `budget_alert_logs` | Immutable alert dispatch history | 1 year minimum |
| `dpdp_consent_logs` | Immutable Sec 6 grant/withdrawal proofs | 1+ year compliance hold |
| `dpdp_rights_requests` | Access, correction, erasure, nomination, grievance (`<=90d` SLA) | 1+ year compliance hold |
| `app_config` | Feature flags (`enable_stage4_retainer`, `enable_blueprint_pdf`, kill-switches) | System config |
| `admin_audit_logs` | Immutable admin mutation audit trail | 1 year minimum (Rule 8(3)) / 180d CERT-In |
