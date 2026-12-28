# 08 — Deployment & Incident Runbook (v3.0)

## 1. Local Quick Start
```bash
docker compose up -d
pnpm.cmd install
pnpm.cmd db:migrate
pnpm.cmd db:seed
pnpm.cmd dev
```

## 2. Production Topology (Mumbai, India)
- **Compute:** 2× Mumbai VPS / HA containers (Node.js 24+, Fastify) behind Nginx/Cloudflare TLS 1.3.
- **Database:** Managed PostgreSQL 16+ (or HA Mumbai VPS) with daily encrypted `pg_dump` -> E2E Object Storage (`0–250 GB` `$10/mo`) or S3-compatible bucket. Verify restore drill monthly.
- **Cache:** Redis 7+ (concurrency semaphores, rate limits, shared `app_config`).
- **AWS Activate Credit:** `$1,000` credit valid through `30-Sep-2028` (use for staging/backups/SES).

## 3. Capacitor 9 Mobile Build Notes
- **Requirements:** Node `24+`, Xcode `27+` (macOS required for iOS compilation), iOS `16+` (SwiftUI `App.swift`/`CapacitorView.swift`, SPM-only), Android `minSdk 26` / `compileSdk 37` / `targetSdk 37`, R8 minify enabled for release.
- **Commands (run on respective SDK hosts):**
  - `pnpm.cmd --filter @rks/web-mobile build`
  - `npx cap sync android` / `npx cap sync ios`

## 4. n8n Cloud Alert Workflow Import
1. Import `infra/n8n/budget_alert_workflow.json` into n8n Cloud.
2. Import `infra/n8n/daily_margin_digest.json`.
3. Configure `X-RKS-Alert-Secret`, AWS SES/Resend SMTP, Meta WhatsApp Utility template (`rks_budget_alert`), and Telegram Bot token.

## 5. CERT-In 6-Hour & DPBI 72-Hour Breach Playbook
1. **T + 0 min:** Isolate affected service, revoke compromised API keys/JWT secrets, preserve logs.
2. **T + 2 hrs:** Assess affected PII categories (`kundli_profiles`, `scholars` KYC, `users`).
3. **T + 6 hrs:** File mandatory cyber-incident report with **CERT-In**.
4. **T + 72 hrs:** Submit detailed breach report to **DPBI** and notify affected Data Principals with mitigation steps.
