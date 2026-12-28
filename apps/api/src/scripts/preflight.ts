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

  results.push({
    name: 'Meta WhatsApp Utility INR Cutover (Dec 31, 2026)',
    ok: !isProd || process.env.META_WA_INR_BILLING_CONFIRMED === 'true',
    detail: `META_WA_INR_BILLING_CONFIRMED=${process.env.META_WA_INR_BILLING_CONFIRMED ?? 'unset'} (alerts must use UTILITY ₹0.115/msg)`,
  });

  results.push({
    name: 'Dev Auth Disabled in Prod',
    ok: !isProd || process.env.AUTH_MODE !== 'mock',
    detail: `NODE_ENV=${ENV.nodeEnv}; AUTH_MODE=${process.env.AUTH_MODE ?? 'mock'}`,
  });

  return results;
}

const checks = runPreflight();
let failed = false;
console.log('=== RKS Astro v3.0 Production Preflight ===');
for (const c of checks) {
  console.log(`[${c.ok ? 'PASS' : 'FAIL'}] ${c.name} — ${c.detail}`);
  if (!c.ok) failed = true;
}
if (failed) process.exit(1);
