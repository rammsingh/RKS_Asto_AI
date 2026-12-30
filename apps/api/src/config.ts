import fs from 'node:fs';
import path from 'node:path';

// Auto-load local .env files (root or apps/api/.env) without extra dependencies
for (const envPath of [path.resolve(process.cwd(), '.env'), path.resolve(process.cwd(), '../../.env')]) {
  if (!fs.existsSync(envPath)) continue;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    if (!(key in process.env)) process.env[key] = val;
  }
}

export const ENV = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 4000),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  databaseUrl: process.env.DATABASE_URL || '',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'dev-access-secret-change-in-production',
  webhookSecret: process.env.N8N_WEBHOOK_SECRET || 'dev-alert-secret',
  n8nBudgetAlertWebhook: process.env.N8N_BUDGET_ALERT_WEBHOOK || '',
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
  razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || 'dev-razorpay-secret',
  publicWebUrl: process.env.PUBLIC_WEB_URL || 'http://localhost:5173',
  adminAlertEmail: process.env.ADMIN_ALERT_EMAIL || 'director@rksglobal.co.in',
  adminAlertWhatsapp: process.env.ADMIN_ALERT_WHATSAPP || '',
  aiMode: (process.env.AI_MODE || 'mock') as 'mock' | 'sandbox' | 'live',
  voiceMode: (process.env.VOICE_MODE || 'mock') as 'mock' | 'sandbox' | 'live',
  billingMode: (process.env.BILLING_MODE || 'mock') as 'mock' | 'sandbox' | 'live',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  sarvamRatePerMinInr: Number(process.env.SARVAM_RATE_PER_MIN_INR || 3.15),
  elevenRatePerMinUsd: 0.0829,
  elevenMaxConcurrent: Number(process.env.ELEVENLABS_MAX_CONCURRENT || 15),
  elevenBurstEnabled: false, // HARD LOCKED OFF to prevent $0.16/min burst spikes
  fxUsdInr: Number(process.env.FX_USD_INR || 93.47),
  scholarTdsSection: process.env.SCHOLAR_TDS_SECTION || '393(1)[6(iii)]',
  scholarTdsPct: Number(process.env.SCHOLAR_TDS_PCT || 10),
  enableStage4Retainer: process.env.ENABLE_STAGE4_RETAINER === 'true',
  enableBlueprintPdf: process.env.ENABLE_BLUEPRINT_PDF === 'true',
};
