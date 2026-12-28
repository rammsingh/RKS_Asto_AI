export const MARKETING_EVENTS = [
  'kundli_generated',
  'stage0_chat_limit_hit',
  'starter_subscribed',
  'pro_subscribed',
  'blueprint_purchased',
  'master_session_booked',
  'private_circle_invited',
  'private_circle_joined',
] as const;

export type MarketingEventName = (typeof MARKETING_EVENTS)[number];

const FORBIDDEN_PII_OR_HEALTH_KEYS = ['dob', 'tob', 'birthPlace', 'email', 'phone', 'pan', 'anxiety', 'depression', 'therapy', 'loneliness', 'diagnosis'];

/** Strips any PII or clinical/health terms from analytics/CAPI payloads before dispatch. */
export function sanitizeMarketingPayload(payload: Record<string, unknown>): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(payload)) {
    const lk = k.toLowerCase();
    if (FORBIDDEN_PII_OR_HEALTH_KEYS.some((f) => lk.includes(f.toLowerCase()))) continue;
    if (typeof v === 'string' && /(anxiety|depression|therapy|loneliness|diagnosis)/i.test(v)) continue;
    clean[k] = v;
  }
  return clean;
}

/** Dispatches server-side conversion events ONLY when DPDP marketing consent is granted and profile is adult (18+). */
export function shouldDispatchMarketingEvent(opts: { marketingConsentGranted: boolean; isMinorProfile: boolean }): boolean {
  return opts.marketingConsentGranted && !opts.isMinorProfile;
}
