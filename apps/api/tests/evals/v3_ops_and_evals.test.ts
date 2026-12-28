import { describe, expect, it } from 'vitest';
import {
  formatCurrencyLocale,
  LOCALE_REGISTRY,
  sanitizeMarketingPayload,
  shouldDispatchMarketingEvent,
} from '@rks/shared';
import { calculateTdsWithholding } from '../../src/services/taxWithholding.js';

describe('Prompt #3–#5 verification: Marketing, 17-Locale & TDS', () => {
  it('suppresses marketing pixels when DPDP consent is off or profile is minor', () => {
    expect(shouldDispatchMarketingEvent({ marketingConsentGranted: false, isMinorProfile: false })).toBe(false);
    expect(shouldDispatchMarketingEvent({ marketingConsentGranted: true, isMinorProfile: true })).toBe(false);
    expect(shouldDispatchMarketingEvent({ marketingConsentGranted: true, isMinorProfile: false })).toBe(true);
    const cleaned = sanitizeMarketingPayload({ event: 'starter_subscribed', dob: '1990-01-01', note: 'anxiety', tier: 'starter' });
    expect(cleaned).toEqual({ event: 'starter_subscribed', tier: 'starter' });
  });

  it('registers all 17 locales with od-IN mapping and ur-IN RTL', () => {
    expect(Object.keys(LOCALE_REGISTRY)).toHaveLength(17);
    expect(LOCALE_REGISTRY['or-IN'].sarvamTtsCode).toBe('od-IN');
    expect(LOCALE_REGISTRY['ur-IN'].dir).toBe('rtl');
    expect(formatCurrencyLocale(125000, 'INR', 'en-IN')).toContain('1,25,000');
  });

  it('computes Section 393 TDS and Section 397(2) no-PAN 20% fallback accurately', () => {
    const under = calculateTdsWithholding({ mode: 'professional_393_6iii', fyCumulativeBeforeInr: 10000, payoutGrossInr: 15000, hasValidPan: true });
    expect(under.tdsAmountInr).toBe(0);

    const overPan = calculateTdsWithholding({ mode: 'professional_393_6iii', fyCumulativeBeforeInr: 45000, payoutGrossInr: 10000, hasValidPan: true });
    expect(overPan.tdsAmountInr).toBe(1000);

    const noPan = calculateTdsWithholding({ mode: 'commission_393_1ii', fyCumulativeBeforeInr: 25000, payoutGrossInr: 10000, hasValidPan: false });
    expect(noPan.appliedRatePct).toBe(20);
    expect(noPan.tdsAmountInr).toBe(2000);
  });
});
