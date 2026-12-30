import { describe, expect, it } from 'vitest';
import { buildServer } from '../src/server.js';
import { scrubPii, getObservabilityConfig } from '../src/services/observability.js';
import { dispatchSupportTicket } from '../src/services/supportAdapter.js';
import { handlePlayRtdnNotification, handleAppleV2Notification } from '../src/services/storeWebhooks.js';
import {
  buildGeminiSystemPrompt,
  detectLanguageStyle,
  formatIstDate,
  SHARED_GEMINI_SYSTEM_PREFIX,
} from '../src/services/aiService.js';
import { calculateVedicChart } from '@rks/astrology';

describe('Module-by-Module Unit Tests', () => {
  describe('Observability & PII Scrubbing (observability.ts)', () => {
    it('scrubs emails, phones, DOBs, and sensitive keys while keeping sendDefaultPii=false', () => {
      const cfg = getObservabilityConfig();
      expect(cfg.sendDefaultPii).toBe(false);
      expect(cfg.serviceName).toBe('rks-astro-api');

      const scrubbed = scrubPii({
        email: 'user@example.com',
        phone: '9876543210',
        dob: '1990-01-01',
        nested: 'Contact me at test@rksglobal.co.in or 9654946353 born 1983-03-01',
        safeField: 'hello',
      }) as Record<string, unknown>;

      expect(scrubbed.email).toBe('[REDACTED]');
      expect(scrubbed.phone).toBe('[REDACTED]');
      expect(scrubbed.dob).toBe('[REDACTED]');
      expect(String(scrubbed.nested)).toContain('[REDACTED_EMAIL]');
      expect(String(scrubbed.nested)).toContain('[REDACTED_PHONE]');
      expect(String(scrubbed.nested)).toContain('[REDACTED_DOB]');
      expect(scrubbed.safeField).toBe('hello');
    });
  });

  describe('Support Adapter (supportAdapter.ts)', () => {
    it('locks human_review_locked and 2h SLA on crisis_review and sebi_review tickets', async () => {
      const crisis = await dispatchSupportTicket({
        userId: 'u-1',
        category: 'crisis_review',
        subject: 'Urgent help',
        description: 'Needs immediate review',
      });
      expect(crisis.requiresHumanReview).toBe(true);
      expect(crisis.slaHours).toBe(2);
      expect(crisis.tags).toContain('human_review_locked');

      const billing = await dispatchSupportTicket({
        userId: 'u-2',
        category: 'billing',
        subject: 'Receipt copy',
        description: 'Need GST invoice',
      });
      expect(billing.requiresHumanReview).toBe(false);
      expect(billing.slaHours).toBe(48);
    });
  });

  describe('Store Webhooks (storeWebhooks.ts)', () => {
    it('maps Google Play RTDN notification codes accurately', () => {
      expect(handlePlayRtdnNotification({ notificationType: 2 }).action).toBe('renew');
      expect(handlePlayRtdnNotification({ notificationType: 6 }).action).toBe('grace_period');
      expect(handlePlayRtdnNotification({ notificationType: 10 }).action).toBe('pause');
      expect(handlePlayRtdnNotification({ notificationType: 12 }).action).toBe('revoke');
      expect(handlePlayRtdnNotification({ notificationType: 99 }).action).toBe('ignored');
    });

    it('maps Apple App Store V2 notifications accurately', () => {
      expect(handleAppleV2Notification({ notificationType: 'DID_RENEW' }).action).toBe('renew');
      expect(
        handleAppleV2Notification({ notificationType: 'DID_FAIL_TO_RENEW', subtype: 'GRACE_PERIOD' }).action,
      ).toBe('grace_period');
      expect(handleAppleV2Notification({ notificationType: 'REFUND' }).action).toBe('revoke');
      expect(handleAppleV2Notification({ notificationType: 'UNKNOWN' }).action).toBe('ignored');
    });
  });

  describe('AI Language Detection & Prompt Caching (aiService.ts)', () => {
    it('detects Hindi Devanagari, Hinglish, and English accurately', () => {
      expect(detectLanguageStyle('आज मेरा दिन कैसा रहेगा?', 'en-US')).toBe('hi');
      expect(detectLanguageStyle('aaj ka mera din kaisa rahega', 'en-IN')).toBe('hinglish');
      expect(detectLanguageStyle('How does my work week look?', 'en-US')).toBe('en');
    });

    it('formats IST date as YYYY-MM-DD and preserves shared Gemini prefix cache', () => {
      expect(formatIstDate(new Date('2026-12-30T03:00:00Z'))).toBe('2026-12-30');
      const { store } = buildServer();
      const agent = store.agents.get('vedic-guru-aarav')!;
      const chart = calculateVedicChart({
        dob: '1983-03-01',
        tob: '09:30',
        latitude: 28.6139,
        longitude: 77.209,
        ianaTimezone: 'Asia/Kolkata',
      });
      const built = buildGeminiSystemPrompt(
        agent,
        chart,
        { profileName: 'Ramakant', dob: '1983-03-01' },
        'hinglish',
        '2026-12-30',
      );
      expect(built.systemPrompt.startsWith(SHARED_GEMINI_SYSTEM_PREFIX)).toBe(true);
      // DPDP Privacy-by-Design: raw name & DOB must NOT be sent to external LLM; computed chart placements must be present
      expect(built.dynamicSuffix).not.toContain('1983-03-01');
      expect(built.dynamicSuffix).not.toContain('Ramakant');
      expect(built.dynamicSuffix).toContain(chart.moonSign);
      expect(built.dynamicSuffix).toContain(chart.ascendantSign);
      expect(built.dynamicSuffix).toContain('IST');
    });
  });

  describe('Hybrid Voice Router (voiceRouter.ts)', () => {
    it('enforces Stage 0 block, language routing, burst-off semaphore, <5s=₹0, and 30s/60s pulse billing', async () => {
      const { store, voice } = buildServer();
      const admin = store.users.get('00000000-0000-4000-8000-000000000001')!;

      // Hindi -> Sarvam
      const hiSess = voice.startSession(admin, 'hi-IN');
      expect(hiSess.allowed).toBe(true);
      expect(hiSess.provider).toBe('sarvam');
      expect(hiSess.burstEnabled).toBe(false);

      // <5s drop = ₹0
      const drop3 = await voice.endSession(hiSess.sessionId!, 3);
      expect(drop3?.estCostInr).toBe(0);

      // 60s Sarvam = ₹3.15
      const hi60 = voice.startSession(admin, 'hi-IN');
      const end60 = await voice.endSession(hi60.sessionId!, 60);
      expect(end60?.estCostInr).toBeCloseTo(3.15, 2);

      // en-US -> ElevenAgents (burst OFF)
      const enSess = voice.startSession(admin, 'en-US');
      expect(enSess.provider).toBe('elevenlabs');
      expect(enSess.burstEnabled).toBe(false);
      await voice.endSession(enSess.sessionId!, 30);

      // Kill switch blocks voice immediately
      store.featureFlags.kill_switch_voice = true;
      const blocked = voice.startSession(admin, 'hi-IN');
      expect(blocked.allowed).toBe(false);
      store.featureFlags.kill_switch_voice = false;
    });
  });

  describe('Page-by-Page API Endpoint Matrix', () => {
    it('serves Home, Panchang, Kundli, Agents, Scholars, Razorpay, Chart Notes, and DPDP routes cleanly', async () => {
      const { app } = buildServer();
      const adminId = '00000000-0000-4000-8000-000000000001';

      // Health & Public Config
      expect((await app.inject({ method: 'GET', url: '/health' })).statusCode).toBe(200);
      const cfg = (await app.inject({ method: 'GET', url: '/api/config/public' })).json();
      expect(cfg.observability.sendDefaultPii).toBe(false);

      // Panchang
      const panchang = await app.inject({ method: 'GET', url: '/api/panchang/today' });
      expect(panchang.statusCode).toBe(200);
      expect(panchang.json().moonSign).toBeTruthy();

      // Free Kundli
      const kundli = await app.inject({
        method: 'POST',
        url: '/api/kundli',
        payload: {
          dob: '1995-05-15',
          tob: '09:30',
          latitude: 25.3167,
          longitude: 84.2667,
          ianaTimezone: 'Asia/Kolkata',
        },
      });
      expect(kundli.statusCode).toBe(200);
      expect(kundli.json().ascendantSign).toBeTruthy();
      expect(kundli.json().moonSign).toBeTruthy();

      // Agents & Scholars
      expect((await app.inject({ method: 'GET', url: '/api/agents' })).json().agents.length).toBeGreaterThanOrEqual(4);
      expect((await app.inject({ method: 'GET', url: '/api/scholars' })).json().scholars.length).toBeGreaterThanOrEqual(4);

      // Razorpay create-link (server-authoritative mock mode when keys unset)
      const rzp = await app.inject({
        method: 'POST',
        url: '/api/payments/razorpay/create-link',
        payload: { planCode: 'starter', currency: 'INR', customerEmail: 'ramakant1352@gmail.com' },
      });
      expect(rzp.statusCode).toBe(200);
      expect(rzp.json().amountSubunits).toBe(19900);

      // Razorpay callback redirect (cancelled vs paid)
      const cbCancel = await app.inject({
        method: 'GET',
        url: '/api/payments/razorpay/callback?plan=starter&razorpay_payment_link_status=cancelled',
      });
      expect(cbCancel.statusCode).toBe(302);
      expect(cbCancel.headers.location).toContain('payment=cancelled');

      const cbPaid = await app.inject({
        method: 'GET',
        url: '/api/payments/razorpay/callback?plan=pro&razorpay_payment_link_status=paid',
      });
      expect(cbPaid.statusCode).toBe(302);
      expect(cbPaid.headers.location).toContain('payment=success');

      // AES-256-GCM Chart Notes CRUD
      const createNote = await app.inject({
        method: 'POST',
        url: '/api/chart-notes',
        headers: { 'x-user-id': adminId },
        payload: { title: 'Test Worksheet', body: 'Private encrypted note' },
      });
      expect(createNote.statusCode).toBe(201);
      const noteId = createNote.json().id;
      const listNotes = (await app.inject({ method: 'GET', url: '/api/chart-notes', headers: { 'x-user-id': adminId } })).json();
      expect(listNotes.notes.some((n: { id: string; body: string }) => n.id === noteId && n.body === 'Private encrypted note')).toBe(true);
      expect((await app.inject({ method: 'DELETE', url: `/api/chart-notes/${noteId}`, headers: { 'x-user-id': adminId } })).statusCode).toBe(200);

      // DPDP Rights & Public Delete Account
      const dpdp = await app.inject({
        method: 'POST',
        url: '/api/dpdp/rights',
        headers: { 'x-user-id': adminId },
        payload: { requestType: 'access', details: 'Export my data' },
      });
      expect(dpdp.statusCode).toBe(201);
      const del = await app.inject({
        method: 'POST',
        url: '/api/public/delete-account',
        payload: { email: 'delete-test@example.com' },
      });
      expect(del.statusCode).toBe(200);
    });
  });
});
