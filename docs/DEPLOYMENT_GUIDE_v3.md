# Production Deployment Guide — RKS Astro & Clarity Platform (v3.0)

**Parent Company:** RKS Global AI Consulting Pvt. Ltd. (`rksglobal.co.in`, `director@rksglobal.co.in`)  
**Registered Office:** Unit 124, 5th Floor, Gaur World Smart Street, Greater Noida West, UP, India  
**Model:** **v3.0 — 5-Stage Smart Value Ladder Funnel (Zero Ads)**  
**Target Region:** Mumbai, India (DPDP-friendly hosting)  
**GitHub Repo:** `https://github.com/rammsingh/RKS_Asto_AI` (`main`)

---

## 1. Prerequisites & Accounts

Before deploying to production, confirm you have:

- **Hosting (Mumbai, India):** 2× VPS (e.g., Hostinger Mumbai KVM 4: 4 vCPU, 16 GB RAM, 200 GB NVMe) or managed cloud equivalent + 1× E2E Networks Mumbai Object Storage bucket for encrypted backups/KYC.
- **Domain & DNS:** Primary domain (e.g., `rksastro.ai` / `api.rksastro.ai`) routed through Cloudflare (TLS 1.3 Full Strict, HSTS enabled).
- **Live Credentials (do NOT commit to Git):**
  - `GEMINI_API_KEY` (`gemini-3.5-flash-lite` pinned — never `3.1-flash-lite` or `ElevenAgents` text).
  - `SARVAM_API_KEY` (Growth `₹3.15/min` or PAYG `₹3.50/min`).
  - `ELEVENLABS_API_KEY` (**verify Burst Pricing toggle is OFF** in dashboard).
  - `GOOGLE_OAUTH_CLIENT_ID` & Apple Services ID / Team ID.
  - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`.
  - Meta WhatsApp Business Cloud API (**INR billing active by Dec 31, 2026** + `UTILITY` template `rks_budget_alert` approved at `₹0.115/msg`).
  - `AWS SES` / `Resend` email + Telegram Bot token (imported into n8n Cloud).
  - Google Play Console (`$25`, **15% fee tier enrolled**) & Apple Developer (`$99/yr`, **15% Small Business enrolled**).

---

## 2. Server Setup & Hardening (Ubuntu 24.04 LTS — Mumbai VPS)

```bash
# 1. Update system & install base tools
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git nginx ufw fail2ban chrony postgresql-client openssl

# 2. Firewall (SSH, HTTP, HTTPS only)
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable

# 3. Verify NTP time sync (CERT-In Indian jurisdiction compliance)
timedatectl status
chronyc tracking

# 4. Install Node.js 24 LTS & pnpm 10
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pnpm@10 pm2
```

---

## 3. PostgreSQL 16 & Redis 7 Deployment

### Option A — Docker Compose (Recommended for single-node start)
```bash
git clone https://github.com/rammsingh/RKS_Asto_AI.git
cd RKS_Asto_AI
docker compose up -d
```

### Option B — Managed PostgreSQL 16 (Recommended for production scale)
Apply the schema migration:
```bash
psql "$DATABASE_URL" -f db/migrations/001_initial_v3.sql
```

> **CRITICAL:** Never run `db/seeds/dev_seed.sql` with demo accounts in production (`NODE_ENV=production`). Insert only production `tier_entitlements`, `astro_disciplines`, `astro_agents`, `budget_guardrails`, and `app_config` rows.

### Automated Daily Encrypted Backup (Cron)
Add to crontab (`crontab -e`) for daily 02:30 AM IST encrypted backup:
```bash
0 21 * * * /bin/bash -c 'pg_dump -Fc "$DATABASE_URL" | openssl enc -aes-256-cbc -pbkdf2 -salt -pass env:BACKUP_ENC_KEY -out /var/backups/rks_$(date +\%F).dump.enc'
```
Upload encrypted `.dump.enc` files daily to your **Mumbai E2E Object Storage** bucket and test restoring into a temp database once a month.

---

## 4. Production `.env` Setup

Copy `.env.example` to `.env` on the server (never commit `.env`):
```bash
cp .env.example .env
chmod 600 .env
```

Generate strong random secrets:
```bash
openssl rand -hex 32   # Use for JWT_ACCESS_SECRET
openssl rand -hex 32   # Use for JWT_REFRESH_SECRET
openssl rand -hex 32   # Use for FIELD_ENCRYPTION_KEY_HEX (64 hex chars / 32 bytes)
openssl rand -hex 24   # Use for N8N_WEBHOOK_SECRET
```

Mandatory production flags in `.env`:
```env
NODE_ENV=production
PORT=4000
CORS_ORIGIN=https://rksastro.ai
APP_BRAND_NAME="RKS Astro"

AUTH_MODE=live
AI_MODE=live
VOICE_MODE=live
BILLING_MODE=live
ALERT_MODE=live

GEMINI_MODEL=gemini-3.5-flash-lite
ELEVENLABS_BURST_ENABLED=false
ELEVENLABS_BURST_CONFIRMED_OFF=true
META_WA_INR_BILLING_CONFIRMED=true
ENABLE_STAGE4_RETAINER=false
ENABLE_BLUEPRINT_PDF=false
```

---

## 5. Build, Preflight & Start Backend API (`apps/api`)

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm preflight:prod   # MUST exit 0 with all checks PASS!
```

Start API via **PM2** (auto-restart on crash & reboot):
```bash
pm2 start apps/api/dist/index.js --name rks-api
pm2 save
pm2 startup
```

Verify health & readiness probes:
```bash
curl -s http://localhost:4000/healthz
curl -s http://localhost:4000/readyz
curl -s http://localhost:4000/api/panchang/today
```

---

## 6. Deploy Frontend Web App (`apps/web-mobile`) with Nginx + TLS

Copy built static files (`apps/web-mobile/dist`) to `/var/www/rks-astro`:
```bash
sudo mkdir -p /var/www/rks-astro
sudo cp -r apps/web-mobile/dist/* /var/www/rks-astro/
```

Create `/etc/nginx/sites-available/rks-astro`:
```nginx
server {
    listen 80;
    server_name rksastro.ai www.rksastro.ai;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name rksastro.ai;

    # Managed via Cloudflare Origin Certificate or Certbot Let's Encrypt
    ssl_certificate     /etc/ssl/rks/fullchain.pem;
    ssl_certificate_key /etc/ssl/rks/privkey.pem;
    ssl_protocols       TLSv1.3 TLSv1.2;

    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;

    root /var/www/rks-astro;
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:4000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /healthz { proxy_pass http://127.0.0.1:4000/healthz; }
    location /readyz  { proxy_pass http://127.0.0.1:4000/readyz; }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Enable and reload Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/rks-astro /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

---

## 7. Import `n8n` Cloud Alert Workflows

1. Log in to **n8n Cloud** → **Workflows → Import from File**:
   - `infra/n8n/budget_alert_workflow.json` (`POST /rks-budget-alert`, verifies `X-RKS-Alert-Secret`)
   - `infra/n8n/daily_margin_digest.json` (Daily 9:00 AM IST `GET /api/admin/margin-digest`)
2. Configure Email (`SES`/`Resend`), Meta WhatsApp **Utility** template (`rks_budget_alert`), and Telegram Bot credentials.
3. Activate both workflows and click **"Send Test Alert"** inside the Admin Command Center.

---

## 8. Capacitor 9 Mobile App Store Deployment

### Android (Google Play — Run on Android Studio Host)
```bash
cd apps/web-mobile
pnpm build
npx cap sync android
npx cap open android
```
- Confirm `minSdk 26`, `compileSdk 37`, `targetSdk 37`, **R8 minification enabled** (targeting Play's **Feb 15, 2027 `>=25%` DEX optimization** rule).
- Build signed **Release AAB** → upload to **Internal Testing → Closed Beta (100 users) → Staged Rollout (`1% → 5% → 20% → 50% → 100%`)**.

### iOS (Apple App Store — Run on macOS with Xcode 27+)
```bash
cd apps/web-mobile
pnpm build
npx cap sync ios
npx cap open ios
```
- Verify **SwiftUI entry**, **SPM-only** (no CocoaPods/XCFramework), deployment target **iOS 16+**, **Xcode 27 / iOS 27 SDK** (April 2027 mandate), `PrivacyInfo.xcprivacy`, Sign in with Apple (`4.8`), and in-app Delete Account (`5.1.1(v)`).
- Archive → upload to **TestFlight → 7-Day Phased Release (`1% → 2% → 5% → 10% → 20% → 50% → 100%`)**.

---

## 9. Rollback Procedure & Post-Deploy Checklist

- **Immediate Halt Triggers:** Android crash rate `> 1.09%`, ANR `> 0.47%`, API `5xx > 2%`, or **any** SEBI/crisis bypass leak (`>= 1`).
- **Quick Rollback:**
  ```bash
  git checkout <previous-stable-tag>
  pnpm install --frozen-lockfile && pnpm build
  pm2 reload rks-api
  sudo cp -r apps/web-mobile/dist/* /var/www/rks-astro/
  ```
- **Voice / AI Emergency Stop:** Toggle `kill_switch_voice` or `kill_switch_ai_chat` to `true` inside the **Admin Command Center** (no server restart required).
- **Pre-Launch Reminders:** Complete all items in [`docs/HUMAN_ACTION_ITEMS.md`](file:///c:/Projects/Github/RKS_AI_Astro/docs/HUMAN_ACTION_ITEMS.md) and obtain CA/Legal signatures in [`docs/LEGAL_TAX_CA_SIGNOFF.md`](file:///c:/Projects/Github/RKS_AI_Astro/docs/LEGAL_TAX_CA_SIGNOFF.md).
