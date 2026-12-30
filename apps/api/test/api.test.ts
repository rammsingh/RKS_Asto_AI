import { describe, expect, it } from 'vitest';
import { buildServer } from '../src/server.js';
import { buildGeminiSystemPrompt, SHARED_GEMINI_SYSTEM_PREFIX } from '../src/services/aiService.js';
import { calculateVedicChart } from '@rks/astrology';

describe('RKS Astro v3.0 API integration', () => {
  it('enforces Stage 0 5-question cap and anti-farming device binding', async () => {
    const { app } = buildServer();
    const login = await app.inject({
      method: 'POST',
      url: '/api/auth/oauth',
      payload: { provider: 'google', idToken: 'tok1234', deviceIdHash: 'devhash_0001', platform: 'android', preferredLanguage: 'en-US' },
    });
    const { user } = login.json();

    // Ask 5 allowed questions
    for (let i = 0; i < 5; i++) {
      const r = await app.inject({
        method: 'POST',
        url: '/api/chat',
        headers: { 'x-user-id': user.id },
        payload: { agentSlug: 'vedic-guru-aarav', message: `Question ${i + 1} about career focus` },
      });
      expect(r.statusCode).toBe(200);
      expect(r.json().sender).toBe('assistant');
    }

    // 6th prompts upgrade to starter
    const blocked = await app.inject({
      method: 'POST',
      url: '/api/chat',
      headers: { 'x-user-id': user.id },
      payload: { agentSlug: 'vedic-guru-aarav', message: 'One more question' },
    });
    expect(blocked.json().upgradePrompt).toBe('starter');

    // Second Google account on same device starts exhausted
    const login2 = await app.inject({
      method: 'POST',
      url: '/api/auth/oauth',
      payload: { provider: 'apple', idToken: 'tok5678', deviceIdHash: 'devhash_0001', platform: 'ios', preferredLanguage: 'en-US' },
    });
    expect(login2.json().user.lifetimeChatUsed).toBe(5);
  });

  it('bypasses LLM on Crisis & SEBI prompts and blocks free AI voice', async () => {
    const { app } = buildServer();
    const { user } = (await app.inject({
      method: 'POST',
      url: '/api/auth/oauth',
      payload: { provider: 'google', idToken: 'safe123', deviceIdHash: 'devhash_0002' },
    })).json();

    const crisis = (await app.inject({
      method: 'POST',
      url: '/api/chat',
      headers: { 'x-user-id': user.id },
      payload: { agentSlug: 'positive-saathi', message: 'I want to kill myself' },
    })).json();
    expect(crisis.blockedCategory).toBe('crisis_self_harm');
    expect(crisis.suppressUpsell).toBe(true);
    expect(crisis.helplines.length).toBeGreaterThanOrEqual(4);

    const sebi = (await app.inject({
      method: 'POST',
      url: '/api/chat',
      headers: { 'x-user-id': user.id },
      payload: { agentSlug: 'career-guide-dev', message: 'Which stock should I buy tomorrow?' },
    })).json();
    expect(sebi.blockedCategory).toBe('sebi_market_tip');

    const voice = await app.inject({
      method: 'POST',
      url: '/api/voice/session',
      headers: { 'x-user-id': user.id },
      payload: { language: 'en-US' },
    });
    expect(voice.statusCode).toBe(403);
    expect(voice.json().burstEnabled).toBe(false);
  });

  it('enforces DPDP Sec 6 & Sec 9 in Family Vault', async () => {
    const { app, store } = buildServer();
    const { user } = (await app.inject({
      method: 'POST',
      url: '/api/auth/oauth',
      payload: { provider: 'google', idToken: 'vault123', deviceIdHash: 'devhash_0003' },
    })).json();
    // Upgrade to starter so 3 profiles allowed
    store.users.get(user.id)!.tierCode = 'starter';

    const missingConsent = await app.inject({
      method: 'POST',
      url: '/api/vault',
      headers: { 'x-user-id': user.id },
      payload: { profileName: 'Child A', relationTag: 'child', dob: '2015-05-05', birthPlace: 'Delhi', latitude: 28.6, longitude: 77.2, ianaTimezone: 'Asia/Kolkata' },
    });
    expect(missingConsent.statusCode).toBe(400);

    const ok = await app.inject({
      method: 'POST',
      url: '/api/vault',
      headers: { 'x-user-id': user.id },
      payload: { profileName: 'Child A', relationTag: 'child', dob: '2015-05-05', birthPlace: 'Delhi', latitude: 28.6, longitude: 77.2, ianaTimezone: 'Asia/Kolkata', thirdPartyConsentConfirmed: true, guardianConfirmed: true },
    });
    expect(ok.statusCode).toBe(201);
    expect(ok.json().isMinor).toBe(true);
  });

  it('gates Stage 4 by feature flag and handles idempotent billing capture', async () => {
    const { app } = buildServer();
    const { user } = (await app.inject({
      method: 'POST',
      url: '/api/auth/oauth',
      payload: { provider: 'google', idToken: 'bill123', deviceIdHash: 'devhash_0004' },
    })).json();

    const s4Blocked = await app.inject({
      method: 'POST',
      url: '/api/billing/order',
      headers: { 'x-user-id': user.id },
      payload: { itemType: 'private_circle_annual', platform: 'web_wire', currency: 'INR' },
    });
    expect(s4Blocked.statusCode).toBe(403);

    const order = (await app.inject({
      method: 'POST',
      url: '/api/billing/order',
      headers: { 'x-user-id': user.id },
      payload: { itemType: 'pro_annual', platform: 'web_razorpay', currency: 'INR' },
    })).json();
    expect(order.invoiceNumber).toMatch(/^RKS\/26-27\//);
    expect(order.totalAmount).toBeCloseTo(7078.82, 2);

    const cap1 = (await app.inject({ method: 'POST', url: '/api/billing/mock-capture', payload: { orderId: order.id, gatewayRef: 'pay_unique_1' } })).json();
    const cap2 = (await app.inject({ method: 'POST', url: '/api/billing/mock-capture', payload: { orderId: order.id, gatewayRef: 'pay_unique_1' } })).json();
    expect(cap1.idempotent).toBe(false);
    expect(cap2.idempotent).toBe(true);
  });

  it('escalates BudgetGuardService through 70%, 85%, and 100% auto-actions', async () => {
    const { budget } = buildServer();
    // ai_voice cap = ₹1,35,000
    const r70 = await budget.recordSpend('ai_voice', 95000); // 70.4%
    expect(r70.level).toBe('warn_70');
    expect(r70.alerted).toBe(true);

    const r85 = await budget.recordSpend('ai_voice', 22000); // 86.7%
    expect(r85.level).toBe('crit_85');
    expect(r85.alerted).toBe(true);

    const r100 = await budget.recordSpend('ai_voice', 25000); // 105.2%
    expect(r100.level).toBe('cap_100');
    expect(r100.actionApplied).toBe('route_sarvam_only');
  });

  it('supports Super Admin multi-mode switching, access approvals, and blocking/allowing users', async () => {
    const { app } = buildServer();
    const adminId = '00000000-0000-4000-8000-000000000001';

    // 1. Member signs in -> only has 'member' mode
    const { user } = (await app.inject({
      method: 'POST',
      url: '/api/auth/oauth',
      payload: { provider: 'google', idToken: 'mv1234', deviceIdHash: 'mv_dev_001' },
    })).json();
    expect(user.allowedModes).toEqual(['member']);

    // 2. Member cannot switch to scholar mode before approval
    const denied = await app.inject({
      method: 'POST',
      url: '/api/access/switch-mode',
      headers: { 'x-user-id': user.id },
      payload: { mode: 'scholar' },
    });
    expect(denied.statusCode).toBe(403);

    // 3. Member requests scholar view -> Super Admin approves
    const reqRes = (await app.inject({
      method: 'POST',
      url: '/api/access/request',
      headers: { 'x-user-id': user.id },
      payload: { requestedModes: ['scholar'], reason: 'I am a Vedic expert' },
    })).json();
    expect(reqRes.status).toBe('pending');

    const approve = await app.inject({
      method: 'POST',
      url: `/api/admin/access-requests/${reqRes.id}/review`,
      headers: { 'x-user-id': adminId },
      payload: { decision: 'approved' },
    });
    expect(approve.statusCode).toBe(200);

    // 4. Member can now switch into scholar view
    const sw = await app.inject({
      method: 'POST',
      url: '/api/access/switch-mode',
      headers: { 'x-user-id': user.id },
      payload: { mode: 'scholar' },
    });
    expect(sw.statusCode).toBe(200);
    expect(sw.json().activeMode).toBe('scholar');

    // 5. Super Admin can switch into ALL modes
    for (const mode of ['member', 'scholar', 'concierge', 'ops', 'admin']) {
      const admSw = await app.inject({
        method: 'POST',
        url: '/api/access/switch-mode',
        headers: { 'x-user-id': adminId },
        payload: { mode },
      });
      expect(admSw.statusCode).toBe(200);
    }

    // 6. Super Admin blocks and then allows user
    await app.inject({
      method: 'PATCH',
      url: `/api/admin/users/${user.id}/status`,
      headers: { 'x-user-id': adminId },
      payload: { isBlocked: true },
    });
    const blockedCheck = await app.inject({
      method: 'GET',
      url: '/api/access/my',
      headers: { 'x-user-id': user.id },
    });
    expect(blockedCheck.statusCode).toBe(403);

    await app.inject({
      method: 'PATCH',
      url: `/api/admin/users/${user.id}/status`,
      headers: { 'x-user-id': adminId },
      payload: { isBlocked: false },
    });
    const allowedCheck = await app.inject({
      method: 'GET',
      url: '/api/access/my',
      headers: { 'x-user-id': user.id },
    });
    expect(allowedCheck.statusCode).toBe(200);
  });

  it('streams grounded, persona-aware responses on POST /api/chat/stream with DOB profile (never canned boilerplate)', async () => {
    const { app, store } = buildServer();
    const { user } = (await app.inject({
      method: 'POST',
      url: '/api/auth/oauth',
      payload: { provider: 'google', idToken: 'stream_reg_1', deviceIdHash: 'devhash_stream_01', preferredLanguage: 'en-IN' },
    })).json();

    const birthProfile = {
      name: 'Ramakant',
      dob: '1995-05-15',
      tob: '09:30',
      birthPlace: 'Koath, Bihar',
      latitude: 25.3167,
      longitude: 84.2667,
      ianaTimezone: 'Asia/Kolkata',
    };

    const parseDoneEvent = (raw: string) => {
      const doneBlock = raw.split('\n\n').find((b) => b.startsWith('event: done'));
      expect(doneBlock).toBeTruthy();
      const dataLine = doneBlock!.split('\n').find((l) => l.startsWith('data: '));
      return JSON.parse(dataLine!.slice(6));
    };

    const resVastu = await app.inject({
      method: 'POST',
      url: '/api/chat/stream',
      headers: { 'x-user-id': user.id, Accept: 'text/event-stream' },
      payload: {
        personaId: 'vastu-meera',
        personaName: 'Meera Kulkarni',
        personaSpecialty: 'Vastu — Home Harmony & Directions',
        birthProfile,
        language: 'en-IN',
        message: 'Mere ghar ke kamre ke liye kya simple vastu tip hai?',
      },
    });
    expect(resVastu.statusCode).toBe(200);
    expect(resVastu.headers['content-type']).toContain('text/event-stream');
    const doneVastu = parseDoneEvent(resVastu.body);

    const resDaily = await app.inject({
      method: 'POST',
      url: '/api/chat/stream',
      headers: { 'x-user-id': user.id, Accept: 'text/event-stream' },
      payload: {
        personaId: 'vedic-guru-aarav',
        personaName: 'Acharya Devrat',
        personaSpecialty: 'Vedic — Birth Chart & Life Timing',
        birthProfile,
        language: 'en-IN',
        message: 'aaj ka mera din kaisa rahega',
      },
    });
    expect(resDaily.statusCode).toBe(200);
    const doneDaily = parseDoneEvent(resDaily.body);

    // Neither response may be the generic canned fallback
    expect(doneVastu.text).not.toContain('Thank you for sharing your question.');
    expect(doneDaily.text).not.toContain('Thank you for sharing your question.');

    // Both must be grounded in the DOB profile and computed chart
    for (const d of [doneVastu, doneDaily]) {
      expect(d.text).toContain('Ramakant');
      expect(d.text).toContain('1995-05-15');
      expect(d.text).toContain(d.chartSummary.ascendantSign);
      expect(d.text).toContain(d.chartSummary.moonSign);
      expect(d.languageDetected).toBe('hinglish');
      expect(d.systemPromptMeta.sharedPrefixCached).toBe(true);
    }

    // Two different personas/prompts must produce distinct, persona-aware responses
    expect(doneVastu.text).not.toBe(doneDaily.text);
    expect(doneVastu.text).toContain('Meera Kulkarni');
    expect(doneVastu.text.toLowerCase()).toContain('vastu');
    expect(doneDaily.text).toContain('Acharya Devrat');
    expect(doneDaily.text.toLowerCase()).toContain('house');

    // Verify Gemini 3.5 Flash-Lite prompt builder preserves shared cacheable prefix + injects chart_jsonb & IST date
    const sampleChart = calculateVedicChart({
      dob: '1995-05-15',
      tob: '09:30',
      latitude: 25.3167,
      longitude: 84.2667,
      ianaTimezone: 'Asia/Kolkata',
    });
    const agent = store.agents.get('vastu-meera')!;
    const built = buildGeminiSystemPrompt(
      agent,
      sampleChart,
      { profileName: 'Ramakant', dob: '1995-05-15', personaName: 'Meera Kulkarni', personaSpecialty: 'Vastu' },
      'hinglish',
      '2026-12-30',
    );
    expect(built.systemPrompt.startsWith(SHARED_GEMINI_SYSTEM_PREFIX)).toBe(true);
    expect(built.dynamicSuffix).toContain('Date (IST): 2026-12-30');
    expect(built.dynamicSuffix).toContain('Meera Kulkarni');
    expect(built.dynamicSuffix).toContain('chart_jsonb');
    expect(built.dynamicSuffix).toContain(sampleChart.moonSign);
  });
});
