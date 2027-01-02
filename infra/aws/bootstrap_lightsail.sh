#!/usr/bin/env bash
# RKS Astro v3.1 — Turnkey AWS Lightsail ($12/mo) Ubuntu 24.04 Bootstrap
# Region: ap-south-1 (Mumbai) | Specs: 2 GB RAM / 2 vCPU / 60 GB SSD / 3 TB transfer
set -euo pipefail

APP_DIR="/var/www/rks-astro"
REPO_URL="https://github.com/rammsingh/RKS_Asto_AI.git"

echo "=== 1. Add 2 GB Swap (keeps Postgres + Redis + Node smooth on 2 GB RAM) ==="
if [ ! -f /swapfile ]; then
  sudo fallocate -l 2G /swapfile
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
fi

echo "=== 2. Install system packages (Nginx, Certbot, Docker, Git, Curl) ==="
sudo apt-get update -y
sudo apt-get install -y nginx certbot python3-certbot-nginx git curl docker.io docker-compose-v2
sudo systemctl enable --now docker nginx

echo "=== 3. Install Node.js 24 LTS, pnpm & pm2 ==="
if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi
sudo npm install -g pnpm pm2

echo "=== 4. Clone or pull RKS Astro ==="
if [ ! -d "$APP_DIR/.git" ]; then
  sudo mkdir -p "$APP_DIR"
  sudo chown "$USER:$USER" "$APP_DIR"
  git clone "$REPO_URL" "$APP_DIR"
else
  cd "$APP_DIR" && git pull origin main
fi

cd "$APP_DIR"

echo "=== 5. Start PostgreSQL 16 + Redis 7 (change password in .env before prod!) ==="
sudo docker compose up -d postgres redis

echo "=== 6. Install dependencies & build monorepo ==="
pnpm install --frozen-lockfile
pnpm build

echo "=== 7. Prepare .env (never overwrites existing .env) ==="
if [ ! -f "$APP_DIR/.env" ]; then
  cp "$APP_DIR/.env.example" "$APP_DIR/.env"
  echo ">>> IMPORTANT: Edit $APP_DIR/.env with your live GEMINI_API_KEY, RAZORPAY_*, and secrets!"
fi

echo "=== 8. Configure Nginx (with SSE proxy_buffering off) ==="
sudo cp "$APP_DIR/infra/aws/nginx_rks_astro.conf" /etc/nginx/sites-available/rks-astro
sudo ln -sf /etc/nginx/sites-available/rks-astro /etc/nginx/sites-enabled/rks-astro
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx

echo "=== 9. Start API with pm2 (auto-restart on boot) ==="
pm2 delete rks-astro-api >/dev/null 2>&1 || true
pm2 start apps/api/dist/index.js --name rks-astro-api --cwd "$APP_DIR"
pm2 save
pm2 startup systemd -u "$USER" --hp "$HOME" || true

echo ""
echo "=== DONE! ==="
echo "Next:"
echo "  1. Edit $APP_DIR/.env (set NODE_ENV=production, PUBLIC_WEB_URL, CORS_ORIGIN, GEMINI_API_KEY, RAZORPAY_*)"
echo "  2. Run: pm2 restart rks-astro-api --update-env"
echo "  3. Enable free HTTPS once domain DNS points here:"
echo "     sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com"
