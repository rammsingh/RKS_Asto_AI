import fs from 'node:fs';
import path from 'node:path';
import { ENV } from '../config.js';

interface CheckResult {
  name: string;
  ok: boolean;
  detail: string;
}

function runPreflight(): CheckResult[] {
  const results: CheckResult[] = [];
  const isProd = ENV.nodeEnv === 'production';

  results.push({
    name: 'Gemini Model Pin',
    ok: ENV.geminiModel === 'gemini-3.5-flash-lite',
    detail: `Configured model: ${ENV.geminiModel} (must stay pinned to gemini-3.5-flash-lite)`,
  });

  results.push({
    name: 'ElevenLabs Burst Lock',
    ok: !ENV.elevenBurstEnabled && (!isProd || process.env.ELEVENLABS_BURST_CONFIRMED_OFF === 'true'),
    detail: `elevenBurstEnabled=${ENV.elevenBurstEnabled}; ELEVENLABS_BURST_CONFIRMED_OFF=${process.env.ELEVENLABS_BURST_CONFIRMED_OFF ?? 'unset'}`,
  });

  results.push({
    name: 'JWT & Field Encryption Entropy',
    ok: !isProd || (ENV.jwtAccessSecret.length >= 32 && (process.env.FIELD_ENCRYPTION_KEY_HEX?.length ?? 0) === 64),
    detail: isProd ? 'Checked production secret lengths (values hidden)' : 'Development mode bypass allowed',
  });

  const waTemplate = process.env.META_WA_UTILITY_TEMPLATE || 'rks_budget_alert';
  results.push({
    name: 'Meta WhatsApp Utility INR Cutover (Dec 31, 2026)',
    ok: (!isProd || process.env.META_WA_INR_BILLING_CONFIRMED === 'true') && waTemplate === 'rks_budget_alert',
    detail: `META_WA_INR_BILLING_CONFIRMED=${process.env.META_WA_INR_BILLING_CONFIRMED ?? 'unset'}; template=${waTemplate} (UTILITY ₹0.115/msg)`,
  });

  results.push({
    name: 'Dev Auth Disabled in Prod',
    ok: !isProd || process.env.AUTH_MODE !== 'mock',
    detail: `NODE_ENV=${ENV.nodeEnv}; AUTH_MODE=${process.env.AUTH_MODE ?? 'mock'}`,
  });

  // Check SEO files for default domain placeholder reminder
  const seoFiles = [
    path.resolve(process.cwd(), '../web-mobile/index.html'),
    path.resolve(process.cwd(), '../web-mobile/public/robots.txt'),
    path.resolve(process.cwd(), '../web-mobile/public/sitemap.xml'),
    path.resolve(process.cwd(), '../web-mobile/public/llms.txt'),
    path.resolve(process.cwd(), '../web-mobile/src/lib/seoManager.ts'),
  ];
  const placeholderHits = seoFiles.filter((f) => fs.existsSync(f) && fs.readFileSync(f, 'utf8').includes('rksastro.ai')).length;
  results.push({
    name: 'SEO Canonical Domain Check',
    ok: !isProd || placeholderHits === 0 || process.env.CUSTOM_DOMAIN_CONFIRMED === 'rksastro.ai',
    detail: `Found rksastro.ai in ${placeholderHits}/5 SEO files (set CUSTOM_DOMAIN_CONFIRMED=rksastro.ai or update to your live domain)`,
  });

  return results;
}

const checks = runPreflight();
let failed = false;
console.log('=== RKS Astro v3.1 Production Preflight ===');
for (const c of checks) {
  console.log(`[${c.ok ? 'PASS' : 'FAIL'}] ${c.name} — ${c.detail}`);
  if (!c.ok) failed = true;
}
if (failed) process.exit(1);
