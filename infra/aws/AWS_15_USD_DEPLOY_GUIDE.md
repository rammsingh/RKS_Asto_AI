# RKS Astro v3.1 — Fixed `$15/mo Max` AWS Deployment Guide

**Recommended Plan:** **AWS Lightsail — Mumbai (`ap-south-1`)**  
**Flat Monthly Price:** **`$12.00 / month`** *(fixed — includes static IPv4, 60 GB SSD, and 3 TB transfer!)*  
*(Compare EC2 `t3.small` or `t4g.small`: once you add public IPv4 `$3.60/mo` + 30 GB gp3 EBS `$2.70/mo`, EC2 crosses **`$17–$22/mo`**.)*

---

## Monthly Cost Breakdown (Stays Under `$15/mo`)

| Item | Monthly Cost | Notes |
|---|---|---|
| **AWS Lightsail Instance** (`2 GB RAM`, `2 vCPU`, `60 GB SSD`, `3 TB transfer`) | **`$12.00`** | Static IPv4 included FREE when attached |
| **PostgreSQL 16 + Redis 7** (Docker on same instance) | **`$0.00`** | No separate RDS charge |
| **SSL/HTTPS** (Let's Encrypt Certbot) | **`$0.00`** | Auto-renews every 90 days |
| **Nginx + Static Web UI + Node 24 API** | **`$0.00`** | SSE buffering disabled for `/api/chat/stream` |
| **Optional Automated Snapshots** (off to stay ≤ `$15`, or manual S3/pg_dump) | `$0.00–$2.50` | Keeps total **`$12.00–$14.50 / mo`** |
| **Total Fixed AWS Cost** | **`$12.00 / mo`** | **20% buffer under `$15/mo` cap** |

---

## Step 1 — Create the Instance (2 Minutes in AWS Console)

1. Open **AWS Console → Lightsail → Create instance**.
2. **Region:** **Mumbai (`ap-south-1`)**
3. **Platform:** `Linux/Unix` → **OS Only** → **Ubuntu 24.04 LTS**
4. **Instance plan:** **`$12 USD/month`** (`2 GB RAM`, `2 vCPU`, `60 GB SSD`, `3 TB transfer`)
5. **Name:** `rks-astro-prod` → click **Create instance**.
6. Go to **Networking → Create static IP** → attach to `rks-astro-prod` (free while attached).
7. Under **IPv4 Firewall**, allow ports:
   - `SSH (22)`
   - `HTTP (80)`
   - `HTTPS (443)`
8. *(Budget safety)* Go to **AWS Billing → Budgets → Create Budget**:
   - **Monthly fixed budget:** **`$14.00`**
   - **Alert email:** `director@rksglobal.co.in` at `80%` (`$11.20`) and `100%` (`$14.00`).

---

## Step 2 — One-Command Deploy (Inside Lightsail Browser SSH)

Click **Connect using SSH** on your instance and run:

```bash
curl -fsSL https://raw.githubusercontent.com/rammsingh/RKS_Asto_AI/main/infra/aws/bootstrap_lightsail.sh | bash
```

---

## Step 3 — Add Live `.env` Keys & Enable HTTPS

```bash
nano /var/www/rks-astro/.env
# Set: NODE_ENV=production, PUBLIC_WEB_URL=https://yourdomain.com,
# CORS_ORIGIN=https://yourdomain.com, JWT_ACCESS_SECRET, FIELD_ENCRYPTION_KEY_HEX,
# GEMINI_API_KEY, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, SARVAM_API_KEY, ELEVENLABS_API_KEY

pm2 restart rks-astro-api --update-env
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

Verify health:
```bash
curl http://127.0.0.1:4000/health
curl http://127.0.0.1:4000/api/panchang/today
```

---

## Redeploy Future GitHub Updates

```bash
cd /var/www/rks-astro && git pull origin main && pnpm install --frozen-lockfile && pnpm build && pm2 restart rks-astro-api
```
