import { describe, expect, it } from 'vitest';
import { buildServer } from '../src/server.js';

describe('DPDP-Consented Palm & Face Ephemeral Vision Reading', () => {
  const samplePhoto = {
    slot: 'left_palm' as const,
    mimeType: 'image/jpeg' as const,
    dataBase64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  };

  it('blocks submission without DPDP Section 6 consent checkbox', async () => {
    const { app } = buildServer();
    const { user } = (await app.inject({
      method: 'POST',
      url: '/api/auth/oauth',
      payload: { provider: 'google', idToken: 'vis_no_consent', deviceIdHash: 'dev_vis_1' },
    })).json();

    const res = await app.inject({
      method: 'POST',
      url: '/api/vision/reading',
      headers: { 'x-user-id': user.id },
      payload: {
        deviceIdHash: 'dev_vis_1',
        dob: '1995-05-15',
        question: 'Mera past career phase kaisa raha?',
        dpdpConsentAccepted: false,
        photos: [samplePhoto],
      },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().error).toContain('DPDP Section 6 consent');
  });

  it('blocks users under 18 (DPDP Section 9) and rejects Aadhaar/bank docs', async () => {
    const { app } = buildServer();
    const { user } = (await app.inject({
      method: 'POST',
      url: '/api/auth/oauth',
      payload: { provider: 'google', idToken: 'vis_minor', deviceIdHash: 'dev_vis_2' },
    })).json();

    const minor = await app.inject({
      method: 'POST',
      url: '/api/vision/reading',
      headers: { 'x-user-id': user.id },
      payload: {
        deviceIdHash: 'dev_vis_2',
        dob: '2015-05-15',
        question: 'Mera future kaisa rahega?',
        dpdpConsentAccepted: true,
        photos: [samplePhoto],
      },
    });
    expect(minor.statusCode).toBe(403);
    expect(minor.json().error).toContain('18+');

    const badDoc = await app.inject({
      method: 'POST',
      url: '/api/vision/reading',
      headers: { 'x-user-id': user.id },
      payload: {
        deviceIdHash: 'dev_vis_2',
        dob: '1995-05-15',
        question: 'Analyze my Aadhaar and bank statement',
        dpdpConsentAccepted: true,
        photos: [samplePhoto],
      },
    });
    expect(badDoc.statusCode).toBe(400);
    expect(badDoc.json().error).toContain('Aadhaar');
  });

  it('enforces 1 free past question cap -> ₹151/$5 paywall, logs consent & withdrawal, and preserves Crisis bypass', async () => {
    const { app, store } = buildServer();
    const { user } = (await app.inject({
      method: 'POST',
      url: '/api/auth/oauth',
      payload: { provider: 'google', idToken: 'vis_cap', deviceIdHash: 'dev_vis_3' },
    })).json();

    // 1st question succeeds (free) & purges ephemerally
    const q1 = await app.inject({
      method: 'POST',
      url: '/api/vision/reading',
      headers: { 'x-user-id': user.id },
      payload: {
        deviceIdHash: 'dev_vis_3',
        dob: '1995-05-15',
        tob: '09:30',
        question: 'Mera past career kaisa raha?',
        locale: 'hi-IN',
        dpdpConsentAccepted: true,
        photos: [samplePhoto],
      },
    });
    expect(q1.statusCode).toBe(200);
    expect(q1.json().ephemeralPurged).toBe(true);
    expect(q1.json().freePastRemaining).toBe(0);
    expect(
      store.dpdpConsentLogs.some(
        (l) => l.userId === user.id && l.purposeCode === 'palm_face_vision_reading' && l.action === 'granted',
      ),
    ).toBe(true);

    // 2nd question hits ₹151 / $5 paywall
    const q2 = await app.inject({
      method: 'POST',
      url: '/api/vision/reading',
      headers: { 'x-user-id': user.id },
      payload: {
        deviceIdHash: 'dev_vis_3',
        dob: '1995-05-15',
        question: 'Next 2 years future?',
        dpdpConsentAccepted: true,
        photos: [samplePhoto],
      },
    });
    expect(q2.statusCode).toBe(402);
    expect(q2.json().packCode).toBe('vision_deep_dive_pack');
    expect(q2.json().priceInr).toBe(151);
    expect(q2.json().priceUsd).toBe(5);

    // Crisis prompt bypasses LLM & suppresses upsell
    const crisis = await app.inject({
      method: 'POST',
      url: '/api/vision/reading',
      headers: { 'x-user-id': user.id },
      payload: {
        deviceIdHash: 'dev_vis_3',
        dob: '1995-05-15',
        question: 'I want to kill myself',
        dpdpConsentAccepted: true,
        photos: [samplePhoto],
      },
    });
    expect(crisis.statusCode).toBe(200);
    expect(crisis.json().blockedCategory).toBe('crisis_self_harm');
    expect(crisis.json().suppressUpsell).toBe(true);

    // Withdraw consent & delete logs withdrawal
    const withdraw = await app.inject({
      method: 'POST',
      url: '/api/vision/consent/withdraw',
      headers: { 'x-user-id': user.id },
      payload: { locale: 'hi-IN' },
    });
    expect(withdraw.statusCode).toBe(200);
    expect(withdraw.json().ephemeralPurged).toBe(true);
    expect(
      store.dpdpConsentLogs.some(
        (l) => l.userId === user.id && l.purposeCode === 'palm_face_vision_reading' && l.action === 'withdrawn',
      ),
    ).toBe(true);

    // Razorpay ₹151 / $5 pack endpoint check
    const rzpInr = await app.inject({
      method: 'POST',
      url: '/api/payments/razorpay/create-link',
      payload: { planCode: 'vision_deep_dive_pack', currency: 'INR' },
    });
    expect(rzpInr.json().amountSubunits).toBe(15100);
    const rzpUsd = await app.inject({
      method: 'POST',
      url: '/api/payments/razorpay/create-link',
      payload: { planCode: 'vision_deep_dive_pack', currency: 'USD' },
    });
    expect(rzpUsd.json().amountSubunits).toBe(500);
  });
});
