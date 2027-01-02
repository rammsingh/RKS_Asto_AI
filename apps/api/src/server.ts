import Fastify, { type FastifyReply, type FastifyRequest } from 'fastify';
import cors from '@fastify/cors';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import {
  ACTIVE_LAUNCH_LOCALES,
  BRAND_CONFIG,
  BudgetCategorySchema,
  ChatRequestSchema,
  DpdpRightsRequestSchema,
  OAuthLoginSchema,
  OnboardingSchema,
  SafetyReportSchema,
  SUPPORTED_LOCALES,
  VaultProfileCreateSchema,
  detectPoachingAttempt,
  encryptField,
  decryptField,
  isMinorDob,
} from '@rks/shared';
import {
  calculateVedicChart,
  computeCompatibilitySummary,
  computeJaiminiSummary,
  generateTransitHeatmap,
  getDailyPanchang,
  adjustChartAyanamsha,
  calculateShodashvarga,
  calculateBhavaChalit,
  calculateAshtakvarga,
  calculateSadeSatiAndMangal,
  calculateKpLite,
  calculateLalKitabChart,
  calculateLoShuGrid,
  calculateVarshaphal,
  calculateAshtakoota36,
} from '@rks/astrology';
import { ENV } from './config.js';
import { ALL_VIEW_MODES, AppStore, SUPER_ADMIN_EMAILS, type UserRecord, type ViewMode } from './store.js';
import { checkDbHealth } from './db/pool.js';
import { BudgetGuardService } from './services/budgetGuard.js';
import { HybridVoiceRouter } from './services/voiceRouter.js';
import { AiChatService } from './services/aiService.js';
import { processVisionReading, VISION_POLICY_VERSION } from './services/visionService.js';
import { BillingService } from './services/billingService.js';
import { getObservabilityConfig } from './services/observability.js';
import { dispatchSupportTicket } from './services/supportAdapter.js';
import { handleAppleV2Notification, handlePlayRtdnNotification } from './services/storeWebhooks.js';

export function buildServer(existingStore?: AppStore) {
  const app = Fastify({ logger: false });
  const store = existingStore ?? new AppStore();
  const budget = new BudgetGuardService(store);
  const voice = new HybridVoiceRouter(store, budget);
  const ai = new AiChatService(store, budget);
  const billing = new BillingService(store, budget);

  app.register(cors, { origin: true, credentials: true });

  // Simple stateless demo auth header resolver (`x-user-id` in mock mode / Bearer stub)
  function getAuthUser(req: FastifyRequest): UserRecord | null {
    const uid = req.headers['x-user-id'];
    if (typeof uid === 'string' && store.users.has(uid)) {
      return store.users.get(uid) ?? null;
    }
    const auth = req.headers.authorization;
    if (typeof auth === 'string' && auth.startsWith('Bearer rks_')) {
      const id = auth.replace('Bearer rks_', '').trim();
      return store.users.get(id) ?? null;
    }
    return null;
  }

  function requireUser(req: FastifyRequest, reply: FastifyReply): UserRecord | null {
    const u = getAuthUser(req);
    if (!u) {
      reply.code(401).send({ error: 'Authentication required' });
      return null;
    }
    if (u.isBlocked && u.role !== 'super_admin') {
      reply.code(403).send({ error: 'Your account is currently paused by the administrator. Please contact support.' });
      return null;
    }
    return u;
  }

  function requireSuperAdmin(req: FastifyRequest, reply: FastifyReply): UserRecord | null {
    const u = requireUser(req, reply);
    if (!u) return null;
    if (u.role !== 'super_admin') {
      reply.code(403).send({ error: 'Super Admin access required' });
      return null;
    }
    return u;
  }

  function requireAdmin(req: FastifyRequest, reply: FastifyReply): UserRecord | null {
    const u = requireUser(req, reply);
    if (!u) return null;
    if (!['super_admin', 'finance', 'scholar_ops', 'rm_lead', 'legal_dpo'].includes(u.role)) {
      reply.code(403).send({ error: 'Admin role required' });
      return null;
    }
    return u;
  }

  // Health & Readiness Probes
  app.get('/health', async () => ({ status: 'ok', version: '3.0.0', zeroAds: true }));
  app.get('/healthz', async () => ({ status: 'ok' }));
  app.get('/readyz', async (_req, reply) => {
    const db = await checkDbHealth();
    return db.ok ? { status: 'ready', db } : reply.code(503).send({ status: 'degraded', db });
  });

  app.get('/api/config/public', async (req) => {
    const rawCountry =
      req.headers['cf-ipcountry'] ??
      req.headers['x-vercel-ip-country'] ??
      req.headers['x-country-code'];
    const headerCountry = typeof rawCountry === 'string' ? rawCountry.trim().toUpperCase() : '';
    const detectedCountry = headerCountry && headerCountry.length === 2 ? headerCountry : 'UNKNOWN';
    const detectedCurrency = detectedCountry === 'IN' ? 'INR' : detectedCountry === 'UNKNOWN' ? 'AUTO' : 'USD';
    return {
      brand: BRAND_CONFIG,
      activeLocales: ACTIVE_LAUNCH_LOCALES,
      supportedLocales: SUPPORTED_LOCALES,
      featureFlags: store.featureFlags,
      tiers: Array.from(store.tiers.values()),
      elevenBurstEnabled: false,
      observability: getObservabilityConfig(),
      grievanceOfficer: {
        name: BRAND_CONFIG.grievanceOfficer,
        email: BRAND_CONFIG.grievanceEmail,
        address: BRAND_CONFIG.grievanceAddress,
      },
      detectedCountry,
      detectedCurrency,
    };
  });

  let panchangCache: { ts: number; data: ReturnType<typeof getDailyPanchang> } | null = null;
  function getCachedTodayPanchang() {
    const now = Date.now();
    if (!panchangCache || now - panchangCache.ts > 60_000) {
      panchangCache = { ts: now, data: getDailyPanchang(new Date()) };
    }
    return panchangCache.data;
  }

  app.get('/api/panchang/today', async () => getCachedTodayPanchang());

  // Matrix item `f5`: Google Play RTDN & Apple App Store Server Notifications V2
  app.post('/api/webhooks/play-rtdn', async (req) => {
    const body = (req.body ?? {}) as { notificationType?: number; subscriptionId?: string };
    return handlePlayRtdnNotification(body);
  });

  app.post('/api/webhooks/apple-v2', async (req) => {
    const body = (req.body ?? {}) as { notificationType?: string; subtype?: string };
    return handleAppleV2Notification(body);
  });

  // Matrix item `l3`: Zoho Desk Free 3-agent support ticket adapter (human-review lock on crisis/SEBI)
  app.post('/api/support/tickets', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) return;
    const parsed = z.object({
      category: z.enum(['billing', 'access', 'dpdp', 'crisis_review', 'sebi_review', 'general']),
      subject: z.string().min(3).max(140),
      description: z.string().min(5).max(2000),
    }).safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    return dispatchSupportTicket({ userId: user.id, ...parsed.data });
  });

  // Matrix item `h4`: Post-session neutral feedback -> Scholar Quality Scorecard & <3.8 auto-pause
  app.post('/api/scholars/:id/feedback', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) return;
    const { id } = req.params as { id: string };
    const parsed = z.object({
      rating: z.number().min(1).max(5),
      neutralNote: z.string().max(600).optional(),
    }).safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const scholar = store.scholars.get(id);
    if (!scholar) return reply.code(404).send({ error: 'Scholar not found' });

    const prevCount = scholar.totalSessions ?? 1;
    const nextAvg = Number((((scholar.avgRating * prevCount) + parsed.data.rating) / (prevCount + 1)).toFixed(2));
    scholar.avgRating = nextAvg;
    scholar.totalSessions = prevCount + 1;
    let autoPaused = false;
    if (nextAvg < 3.8) {
      scholar.approvalStatus = 'suspended';
      autoPaused = true;
    }
    return {
      ok: true,
      scholarId: scholar.id,
      avgRating: scholar.avgRating,
      totalSessions: scholar.totalSessions,
      approvalStatus: scholar.approvalStatus,
      autoPaused,
    };
  });

  // Server-authoritative Razorpay Payment Link creator (never trusts client amounts!)
  app.post('/api/payments/razorpay/create-link', async (req, reply) => {
    const parsed = z.object({
      planCode: z.enum(['starter', 'pro', 'session_1to1', 'vision_deep_dive_pack']),
      currency: z.enum(['INR', 'USD']).default('INR'),
      customerName: z.string().max(80).optional(),
      customerEmail: z.string().email().optional(),
      customerPhone: z.string().max(20).optional(),
    }).safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });

    const { planCode, currency, customerName, customerEmail, customerPhone } = parsed.data;
    const PLAN_AMOUNTS: Record<'starter' | 'pro' | 'session_1to1' | 'vision_deep_dive_pack', { inr: number; usd: number; label: string }> = {
      starter: { inr: 19900, usd: 499, label: 'RKS Astro — Starter Voice Plan (Monthly)' },
      pro: { inr: 69900, usd: 1999, label: 'RKS Astro — Pro Voice Plan (Monthly)' },
      session_1to1: { inr: 500000, usd: 12000, label: 'RKS Astro — Premium 1-to-1 Human Expert Session' },
      vision_deep_dive_pack: { inr: 15100, usd: 500, label: 'RKS Astro — Vision Deep-Dive Pack (Palm + Face + Full Blueprint)' },
    };
    const meta = PLAN_AMOUNTS[planCode];
    const amount = currency === 'INR' ? meta.inr : meta.usd;

    if (!ENV.razorpayKeyId || !ENV.razorpayKeySecret) {
      return {
        mode: 'mock',
        paymentUrl: null,
        planCode,
        currency,
        amountSubunits: amount,
        message: 'Razorpay keys not loaded yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env and restart API to redirect to live payment links.',
      };
    }

    try {
      const auth = Buffer.from(`${ENV.razorpayKeyId}:${ENV.razorpayKeySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/payment_links', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount,
          currency,
          description: meta.label,
          customer: {
            name: customerName || 'RKS Astro Member',
            email: customerEmail || undefined,
            contact: customerPhone || undefined,
          },
          notify: { sms: Boolean(customerPhone), email: Boolean(customerEmail) },
          reminder_enable: true,
          callback_url: `${ENV.publicWebUrl}/api/payments/razorpay/callback?plan=${planCode}${customerEmail ? `&email=${encodeURIComponent(customerEmail)}` : ''}`,
          callback_method: 'get',
          notes: {
            planCode,
            customerEmail: customerEmail || '',
          },
        }),
      });
      const rzpData = (await rzpRes.json()) as { id?: string; short_url?: string; error?: { description?: string } };
      if (!rzpRes.ok || !rzpData.short_url) {
        return reply.code(502).send({ error: rzpData.error?.description || 'Failed to create Razorpay payment link.' });
      }
      return {
        mode: ENV.razorpayKeyId.startsWith('rzp_live_') ? 'live' : 'sandbox',
        paymentUrl: rzpData.short_url,
        paymentLinkId: rzpData.id,
        planCode,
        currency,
        amountSubunits: amount,
      };
    } catch {
      return reply.code(502).send({ error: 'Unable to reach Razorpay API right now.' });
    }
  });

  // Razorpay Payment Link Callback — verifies HMAC signature (when live keys set), upgrades user tier & redirects cleanly
  app.get('/api/payments/razorpay/callback', async (req, reply) => {
    const q = (req.query ?? {}) as Record<string, string | undefined>;
    const planCode =
      q.plan === 'starter' || q.plan === 'pro' || q.plan === 'session_1to1' || q.plan === 'vision_deep_dive_pack'
        ? q.plan
        : 'starter';
    const paymentLinkId = q.razorpay_payment_link_id || '';
    const referenceId = q.razorpay_payment_link_reference_id || '';
    const status = q.razorpay_payment_link_status || '';
    const paymentId = q.razorpay_payment_id || '';
    const signature = q.razorpay_signature || '';

    if (ENV.razorpayKeySecret && paymentLinkId && paymentId && signature) {
      const { createHmac } = await import('node:crypto');
      const expected = createHmac('sha256', ENV.razorpayKeySecret)
        .update(`${paymentLinkId}|${referenceId}|${status}|${paymentId}`)
        .digest('hex');
      if (expected !== signature) {
        return reply.redirect(`${ENV.publicWebUrl}/?payment=error&reason=invalid_signature`);
      }
    }

    if (status === 'paid' || (!ENV.razorpayKeySecret && !status)) {
      const email = q.email?.toLowerCase();
      if (email) {
        const user = Array.from(store.users.values()).find((u) => u.email.toLowerCase() === email);
        if (user) {
          if (planCode === 'starter') user.tierCode = 'starter';
          else if (planCode === 'pro') user.tierCode = 'pro';
          else if (planCode === 'vision_deep_dive_pack') {
            user.visionDeepDiveCredits = (user.visionDeepDiveCredits ?? 0) + 3;
          }
        }
      }
      return reply.redirect(
        `${ENV.publicWebUrl}/?payment=success&plan=${encodeURIComponent(planCode)}${paymentId ? `&ref=${encodeURIComponent(paymentId)}` : ''}`,
      );
    }

    return reply.redirect(`${ENV.publicWebUrl}/?payment=cancelled&plan=${encodeURIComponent(planCode)}`);
  });

  // Jaimini Suite (Atmakaraka, Amatyakaraka, Arudha Lagna, Karakamsha) — zero LLM cost
  app.post('/api/astrology/jaimini', async (req, reply) => {
    const parsed = BirthPayloadSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const chart = calculateVedicChart(parsed.data);
    return {
      chart: { ascendantSign: chart.ascendantSign, moonSign: chart.moonSign, moonNakshatra: chart.moonNakshatra },
      jaimini: computeJaiminiSummary(chart),
    };
  });

  // Transit × Dasha Heatmap & Decision Windows (30 / 90 / 365 days) — zero LLM cost
  app.post('/api/astrology/transit-heatmap', async (req, reply) => {
    const parsed = BirthPayloadSchema.extend({
      horizonDays: z.union([z.literal(30), z.literal(90), z.literal(365)]).default(30),
    }).safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const chart = calculateVedicChart(parsed.data);
    return generateTransitHeatmap(chart, parsed.data.horizonDays);
  });

  // Public Free Kundli endpoint (used by Hub -> Free Kundli form)
  app.post('/api/kundli', async (req, reply) => {
    const parsed = BirthPayloadSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const chart = calculateVedicChart(parsed.data);
    const navamsaAsc = chart.planets.find((p) => p.body === 'Sun')?.navamsaSign ?? chart.ascendantSign;
    return {
      ...chart,
      navamsaAscendant: navamsaAsc,
      vimshottariDasha: {
        currentMahadasha: chart.vimshottariDasha?.[0]?.lord ?? 'Computed',
        periods: chart.vimshottariDasha,
      },
    };
  });

  // v3.1 AstroSage-Parity Deterministic Advanced Astrology Endpoint (zero LLM cost)
  const BirthPayloadSchema = z.object({
    dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    tob: z.string().optional().default('09:30'),
    latitude: z.number().min(-90).max(90).default(28.6139),
    longitude: z.number().min(-180).max(180).default(77.209),
    ianaTimezone: z.string().default('Asia/Kolkata'),
  });

  app.post('/api/astrology/advanced', async (req, reply) => {
    const parsed = BirthPayloadSchema.extend({
      ayanamsha: z.enum(['lahiri', 'raman', 'kp']).default('lahiri'),
      horaryNumber: z.number().int().min(1).max(249).optional(),
      varshaphalYear: z.number().int().min(2026).max(2030).default(2027),
    }).safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });

    const { ayanamsha, horaryNumber, varshaphalYear, ...birth } = parsed.data;
    const baseChart = calculateVedicChart(birth);
    const adjusted = adjustChartAyanamsha(baseChart, ayanamsha);
    return {
      chart: baseChart,
      adjusted,
      shodashvarga: calculateShodashvarga(baseChart),
      bhavaChalit: calculateBhavaChalit(baseChart),
      ashtakvarga: calculateAshtakvarga(baseChart),
      sadeSati: calculateSadeSatiAndMangal(baseChart),
      kpLite: calculateKpLite(baseChart, horaryNumber),
      lalKitab: calculateLalKitabChart(baseChart),
      loShu: calculateLoShuGrid(birth.dob),
      varshaphal: calculateVarshaphal(birth, varshaphalYear),
    };
  });

  // v3.1 Deterministic 36-Guna Ashtakoota Matching
  app.post('/api/astrology/ashtakoota', async (req, reply) => {
    const parsed = z.object({
      personA: BirthPayloadSchema,
      personB: BirthPayloadSchema,
    }).safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });

    const chartA = calculateVedicChart(parsed.data.personA);
    const chartB = calculateVedicChart(parsed.data.personB);
    return {
      personA: { ascendantSign: chartA.ascendantSign, moonSign: chartA.moonSign, moonNakshatra: chartA.moonNakshatra },
      personB: { ascendantSign: chartB.ascendantSign, moonSign: chartB.moonSign, moonNakshatra: chartB.moonNakshatra },
      ashtakoota: calculateAshtakoota36(chartA, chartB),
    };
  });

  // v3.1 Private Encrypted Chart Notes & Scholar Worksheet (AES-256-GCM)
  app.get('/api/chart-notes', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) return;
    const notes = store.chartNotes
      .filter((n) => n.ownerUserId === user.id || user.role === 'super_admin')
      .map((n) => ({
        id: n.id,
        title: n.title,
        authorRole: n.authorRole,
        body: decryptField(n.encryptedPayload),
        createdAt: n.createdAt,
      }));
    return { notes };
  });

  app.post('/api/chart-notes', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) return;
    const parsed = z.object({
      title: z.string().min(1).max(120),
      body: z.string().min(1).max(4000),
    }).safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });

    const note = {
      id: randomUUID(),
      ownerUserId: user.id,
      authorUserId: user.id,
      authorRole: user.role === 'scholar' ? ('scholar' as const) : ('owner' as const),
      title: parsed.data.title.trim(),
      encryptedPayload: encryptField(parsed.data.body.trim()),
      createdAt: new Date().toISOString(),
    };
    store.chartNotes.unshift(note);
    return reply.code(201).send({ id: note.id, title: note.title, authorRole: note.authorRole, body: parsed.data.body.trim(), createdAt: note.createdAt });
  });

  app.delete('/api/chart-notes/:id', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) return;
    const { id } = req.params as { id: string };
    const idx = store.chartNotes.findIndex((n) => n.id === id && (n.ownerUserId === user.id || user.role === 'super_admin'));
    if (idx === -1) return reply.code(404).send({ error: 'Note not found' });
    store.chartNotes.splice(idx, 1);
    return { ok: true };
  });

  // Auth (Google OAuth 2.0 + Sign in with Apple)
  app.post('/api/auth/oauth', async (req, reply) => {
    const parsed = OAuthLoginSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const data = parsed.data;
    const email = (data.email ?? `${data.provider}.${data.idToken.slice(0, 8)}@rksastro.test`).toLowerCase();
    const isOwnerAdmin = SUPER_ADMIN_EMAILS.includes(email);

    let user = Array.from(store.users.values()).find((u) => u.email.toLowerCase() === email);
    if (!user) {
      // Anti-farming: if deviceIdHash already claimed free quota, initialize as exhausted
      const alreadyClaimed = store.deviceClaims.has(data.deviceIdHash);
      user = {
        id: randomUUID(),
        googleUid: data.provider === 'google' ? data.idToken : undefined,
        appleSub: data.provider === 'apple' ? data.idToken : undefined,
        email,
        phone: isOwnerAdmin ? '9654946353' : undefined,
        fullName: data.fullName ?? (isOwnerAdmin ? 'Ramakant Singh (Super Admin)' : 'Member'),
        role: isOwnerAdmin ? 'super_admin' : 'user',
        tierCode: isOwnerAdmin ? 'private_circle' : 'free',
        countryCode: data.preferredLanguage === 'en-US' ? 'US' : 'IN',
        currency: data.preferredLanguage === 'en-US' || data.preferredLanguage === 'en-GB' ? 'USD' : 'INR',
        preferredLanguage: data.preferredLanguage,
        lifetimeChatUsed: isOwnerAdmin ? 0 : alreadyClaimed ? 5 : 0,
        monthlyChatUsed: 0,
        monthlyVoiceSecUsed: 0,
        marketingOptIn: false,
        isBlocked: false,
        allowedModes: isOwnerAdmin ? [...ALL_VIEW_MODES] : ['member'],
        activeMode: isOwnerAdmin ? 'admin' : 'member',
        createdAt: new Date().toISOString(),
      };
      store.users.set(user.id, user);
      if (!alreadyClaimed && !isOwnerAdmin) store.deviceClaims.set(data.deviceIdHash, user.id);
    } else if (isOwnerAdmin) {
      user.role = 'super_admin';
      user.phone = user.phone || '9654946353';
      user.isBlocked = false;
      user.allowedModes = [...ALL_VIEW_MODES];
    }

    if (user.isBlocked && user.role !== 'super_admin') {
      return reply.code(403).send({ error: 'Your account is currently paused by the administrator. Please contact support.' });
    }

    return {
      accessToken: `rks_${user.id}`,
      user,
      tier: store.tiers.get(user.tierCode),
    };
  });

  // Multi-View Mode Switching & Access Requests (Super Admin approval required for multiple views)
  const ViewModeSchema = z.enum(['member', 'scholar', 'concierge', 'ops', 'admin']);

  app.get('/api/access/my', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) return;
    const myRequests = store.accessRequests.filter((r) => r.userId === user.id);
    return {
      activeMode: user.activeMode,
      allowedModes: user.role === 'super_admin' ? ALL_VIEW_MODES : user.allowedModes,
      isSuperAdmin: user.role === 'super_admin',
      requests: myRequests,
    };
  });

  app.post('/api/access/switch-mode', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) return;
    const parsed = z.object({ mode: ViewModeSchema }).safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const targetMode = parsed.data.mode as ViewMode;
    const permitted = user.role === 'super_admin' || user.allowedModes.includes(targetMode);
    if (!permitted) {
      return reply.code(403).send({
        error: `You need Super Admin approval to switch into ${targetMode} view.`,
      });
    }
    user.activeMode = targetMode;
    return { ok: true, activeMode: user.activeMode, allowedModes: user.role === 'super_admin' ? ALL_VIEW_MODES : user.allowedModes };
  });

  app.post('/api/access/request', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) return;
    const parsed = z.object({
      requestedModes: z.array(ViewModeSchema).min(1),
      reason: z.string().max(400).optional(),
    }).safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });

    const newModes = Array.from(new Set(parsed.data.requestedModes)).filter(
      (m) => !user.allowedModes.includes(m)
    ) as ViewMode[];
    if (newModes.length === 0) {
      return reply.code(400).send({ error: 'You already have access to those views.' });
    }

    const request = {
      id: randomUUID(),
      userId: user.id,
      userEmail: user.email,
      userName: user.fullName,
      requestedModes: newModes,
      reason: parsed.data.reason,
      status: 'pending' as const,
      createdAt: new Date().toISOString(),
    };
    store.accessRequests.unshift(request);
    return reply.code(201).send(request);
  });

  // Super Admin User Allow / Block & Multi-View Approval Controls
  app.get('/api/admin/users', async (req, reply) => {
    const admin = requireSuperAdmin(req, reply);
    if (!admin) return;
    return {
      users: Array.from(store.users.values()).map((u) => ({
        id: u.id,
        fullName: u.fullName,
        email: u.email,
        role: u.role,
        tierCode: u.tierCode,
        isBlocked: u.isBlocked,
        activeMode: u.activeMode,
        allowedModes: u.role === 'super_admin' ? ALL_VIEW_MODES : u.allowedModes,
        createdAt: u.createdAt,
      })),
    };
  });

  app.patch('/api/admin/users/:id/status', async (req, reply) => {
    const admin = requireSuperAdmin(req, reply);
    if (!admin) return;
    const id = (req.params as { id: string }).id;
    const parsed = z.object({ isBlocked: z.boolean() }).safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const target = store.users.get(id);
    if (!target) return reply.code(404).send({ error: 'User not found' });
    if (target.role === 'super_admin') return reply.code(400).send({ error: 'Cannot block Super Admin' });
    target.isBlocked = parsed.data.isBlocked;
    store.auditLogs.push({
      id: randomUUID(),
      adminId: admin.id,
      action: parsed.data.isBlocked ? 'block_user' : 'allow_user',
      targetType: 'users',
      targetId: target.id,
      createdAt: new Date().toISOString(),
    });
    return { ok: true, id: target.id, isBlocked: target.isBlocked };
  });

  app.patch('/api/admin/users/:id/modes', async (req, reply) => {
    const admin = requireSuperAdmin(req, reply);
    if (!admin) return;
    const id = (req.params as { id: string }).id;
    const parsed = z.object({
      allowedModes: z.array(ViewModeSchema).min(1),
      activeMode: ViewModeSchema.optional(),
    }).safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const target = store.users.get(id);
    if (!target) return reply.code(404).send({ error: 'User not found' });
    target.allowedModes = Array.from(new Set(parsed.data.allowedModes)) as ViewMode[];
    if (parsed.data.activeMode && target.allowedModes.includes(parsed.data.activeMode)) {
      target.activeMode = parsed.data.activeMode;
    } else if (!target.allowedModes.includes(target.activeMode)) {
      target.activeMode = target.allowedModes[0];
    }
    store.auditLogs.push({
      id: randomUUID(),
      adminId: admin.id,
      action: 'update_user_modes',
      targetType: 'users',
      targetId: target.id,
      createdAt: new Date().toISOString(),
    });
    return { ok: true, id: target.id, allowedModes: target.allowedModes, activeMode: target.activeMode };
  });

  app.get('/api/admin/access-requests', async (req, reply) => {
    const admin = requireSuperAdmin(req, reply);
    if (!admin) return;
    return { requests: store.accessRequests };
  });

  app.post('/api/admin/access-requests/:id/review', async (req, reply) => {
    const admin = requireSuperAdmin(req, reply);
    if (!admin) return;
    const id = (req.params as { id: string }).id;
    const parsed = z.object({ decision: z.enum(['approved', 'rejected']) }).safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const reqItem = store.accessRequests.find((r) => r.id === id);
    if (!reqItem) return reply.code(404).send({ error: 'Request not found' });
    reqItem.status = parsed.data.decision;
    reqItem.reviewedAt = new Date().toISOString();

    if (parsed.data.decision === 'approved') {
      const target = store.users.get(reqItem.userId);
      if (target) {
        target.allowedModes = Array.from(new Set([...target.allowedModes, ...reqItem.requestedModes]));
      }
    }
    store.auditLogs.push({
      id: randomUUID(),
      adminId: admin.id,
      action: `access_request_${parsed.data.decision}`,
      targetType: 'access_requests',
      targetId: id,
      createdAt: new Date().toISOString(),
    });
    return { ok: true, request: reqItem };
  });

  app.post('/api/auth/onboarding', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) return;
    const parsed = OnboardingSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });

    const now = new Date().toISOString();
    user.age18ConfirmedAt = now;
    user.consentAcceptedAt = now;
    user.marketingOptIn = parsed.data.marketingOptIn;
    user.preferredLanguage = parsed.data.preferredLanguage;

    store.dpdpConsentLogs.push(
      { id: randomUUID(), userId: user.id, purposeCode: 'core_kundli_ai', action: 'granted', createdAt: now },
      { id: randomUUID(), userId: user.id, purposeCode: 'marketing', action: parsed.data.marketingOptIn ? 'granted' : 'withdrawn', createdAt: now }
    );
    return { ok: true, user };
  });

  // Account deletion (In-app + Public web flow)
  app.delete('/api/users/me', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) return;
    user.deletionRequestedAt = new Date().toISOString();
    for (const [k, v] of store.vault.entries()) {
      if (v.userId === user.id) store.vault.delete(k);
    }
    store.messages = store.messages.filter((m) => m.userId !== user.id);
    user.visionDeepDiveCredits = 0;
    user.freePastVisionUsed = 0;
    store.dpdpRightsRequests.push({
      id: randomUUID(),
      userId: user.id,
      requestType: 'erasure',
      details: 'In-app account deletion initiated (30-day purge; anonymized GST records retained per law).',
      slaDueAt: new Date(Date.now() + 30 * 86400000).toISOString(),
      status: 'in_progress',
      createdAt: new Date().toISOString(),
    });
    return { ok: true, deletionRequestedAt: user.deletionRequestedAt };
  });

  app.post('/api/public/delete-account', async (req, reply) => {
    const body = z.object({ email: z.string().email(), reason: z.string().max(400).optional() }).safeParse(req.body);
    if (!body.success) return reply.code(400).send({ error: body.error.flatten() });
    return {
      ok: true,
      message: 'Account deletion verification link queued. Processing completes within 30 days (tax records retained per law).',
    };
  });

  // Family Vault (DPDP Sec 6 + Sec 9 + tier caps)
  app.get('/api/vault', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) return;
    const profiles = Array.from(store.vault.values()).filter((p) => p.userId === user.id);
    return { profiles, maxProfiles: store.tiers.get(user.tierCode)?.maxVaultProfiles ?? 1 };
  });

  app.post('/api/vault', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) return;
    const parsed = VaultProfileCreateSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });

    const existing = Array.from(store.vault.values()).filter((p) => p.userId === user.id);
    const maxAllowed = store.tiers.get(user.tierCode)?.maxVaultProfiles ?? 1;
    if (existing.length >= maxAllowed) {
      store.funnelEvents.push({
        id: randomUUID(),
        userId: user.id,
        fromStage: user.tierCode,
        toStage: user.tierCode === 'free' ? 'starter' : 'pro',
        triggerReason: 'vault_limit',
        revenueInr: 0,
        createdAt: new Date().toISOString(),
      });
      return reply.code(403).send({ error: `Vault limit (${maxAllowed}) reached. Upgrade to add more profiles.`, upgradePrompt: user.tierCode === 'free' ? 'starter' : 'pro' });
    }

    const d = parsed.data;
    const minor = isMinorDob(d.dob);
    if (d.relationTag !== 'self' && !d.thirdPartyConsentConfirmed) {
      return reply.code(400).send({ error: 'DPDP Section 6 third-party consent confirmation is required for non-self profiles.' });
    }
    if (minor && !d.guardianConfirmed) {
      return reply.code(400).send({ error: 'DPDP Section 9 parental/guardian confirmation is required for profiles under 18.' });
    }

    const chart = calculateVedicChart({
      dob: d.dob,
      tob: d.tob,
      isTimeUnknown: d.isTimeUnknown,
      latitude: d.latitude,
      longitude: d.longitude,
      ianaTimezone: d.ianaTimezone,
    });

    const profile = {
      id: randomUUID(),
      userId: user.id,
      profileName: d.profileName,
      relationTag: d.relationTag,
      dob: d.dob,
      tob: d.tob,
      isTimeUnknown: d.isTimeUnknown,
      birthPlace: d.birthPlace,
      latitude: d.latitude,
      longitude: d.longitude,
      ianaTimezone: d.ianaTimezone,
      chart,
      isMinor: minor,
      thirdPartyConsentAt: d.relationTag !== 'self' ? new Date().toISOString() : undefined,
      guardianConfirmedAt: minor ? new Date().toISOString() : undefined,
      createdAt: new Date().toISOString(),
    };
    store.vault.set(profile.id, profile);
    return reply.code(201).send(profile);
  });

  app.post('/api/vault/compatibility', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) return;
    const body = z.object({ profileAId: z.string().uuid(), profileBId: z.string().uuid() }).safeParse(req.body);
    if (!body.success) return reply.code(400).send({ error: body.error.flatten() });
    const a = store.vault.get(body.data.profileAId);
    const b = store.vault.get(body.data.profileBId);
    if (!a || !b || a.userId !== user.id || b.userId !== user.id) {
      return reply.code(404).send({ error: 'Profiles not found' });
    }
    return computeCompatibilitySummary(a.chart, b.chart);
  });

  // Agents & AI Chat (SEBI + Crisis + Gemini 3.5 Flash-Lite)
  app.get('/api/agents', async () => ({ agents: Array.from(store.agents.values()).filter((a) => a.isActive) }));

  async function handleChatPayload(req: FastifyRequest, reply: FastifyReply) {
    const user = requireUser(req, reply);
    if (!user) return null;
    const parsed = ChatRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      reply.code(400).send({ error: parsed.error.flatten() });
      return null;
    }
    const slug = parsed.data.personaId || parsed.data.agentSlug || 'vedic-guru-aarav';
    const agent = store.agents.get(slug) ?? Array.from(store.agents.values())[0];

    // 1. Explicit activeProfileId / kundliId -> 2. User's saved 'self' Vault profile -> 3. Incoming birthProfile
    const explicitProfileId = parsed.data.activeProfileId || parsed.data.kundliId || undefined;
    let profile = explicitProfileId ? store.vault.get(explicitProfileId) : undefined;
    if (profile && profile.userId !== user.id && user.role !== 'super_admin') {
      profile = undefined;
    }
    if (!profile) {
      profile =
        Array.from(store.vault.values()).find((v) => v.userId === user.id && v.relationTag === 'self') ??
        Array.from(store.vault.values()).find((v) => v.userId === user.id);
    }

    const bp = parsed.data.birthProfile;
    let activeChart = profile?.chart;
    if (!activeChart && bp?.dob && /^\d{4}-\d{2}-\d{2}$/.test(bp.dob)) {
      try {
        activeChart = calculateVedicChart({
          dob: bp.dob,
          tob: bp.tob || '09:30',
          isTimeUnknown: bp.isTimeUnknown ?? false,
          latitude: bp.latitude ?? 28.6139,
          longitude: bp.longitude ?? 77.209,
          ianaTimezone: bp.ianaTimezone ?? 'Asia/Kolkata',
        });
      } catch {
        activeChart = undefined;
      }
    }

    const todayPanchang = getCachedTodayPanchang();
    return ai.generateReply(
      user,
      agent,
      parsed.data.message,
      parsed.data.language,
      activeChart,
      {
        profileName: bp?.name || profile?.profileName || user.fullName,
        dob: bp?.dob || profile?.dob,
        tob: bp?.tob ?? profile?.tob,
        isTimeUnknown: bp?.isTimeUnknown ?? profile?.isTimeUnknown ?? !(bp?.tob ?? profile?.tob),
        birthPlace: bp?.birthPlace || profile?.birthPlace,
        personaName: parsed.data.personaName || agent.displayName,
        personaSpecialty: parsed.data.personaSpecialty || agent.specialty,
        languageMode: parsed.data.languageMode,
        conversationHistory: parsed.data.conversationHistory,
        todayPanchang,
      },
    );
  }

  app.post('/api/chat', async (req, reply) => {
    const result = await handleChatPayload(req, reply);
    if (!result) return;
    return result;
  });

  app.post('/api/chat/stream', async (req, reply) => {
    const result = await handleChatPayload(req, reply);
    if (!result) return;

    reply.raw.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    });

    const writeEvent = (event: string, data: unknown) => {
      reply.raw.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    writeEvent('meta', {
      messageId: result.messageId,
      sender: result.sender,
      personaUsed: result.personaUsed,
      languageDetected: result.languageDetected,
      chartSummary: result.chartSummary,
      offlineFallback: result.offlineFallback ?? false,
      responseMode: result.responseMode,
      systemPromptMeta: result.systemPromptMeta,
    });

    // Stream response in crisp chunks for natural progressive rendering
    const words = result.text.split(/(\s+)/);
    const chunkSize = 8;
    for (let i = 0; i < words.length; i += chunkSize) {
      writeEvent('chunk', { text: words.slice(i, i + chunkSize).join('') });
    }

    writeEvent('done', result);
    reply.raw.end();
  });

  app.post('/api/chat/report', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) return;
    const parsed = SafetyReportSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const report = { id: randomUUID(), userId: user.id, ...parsed.data, status: 'open', createdAt: new Date().toISOString() };
    store.safetyReports.unshift(report);
    return reply.code(201).send(report);
  });

  // Ephemeral Palm & Face Photo AI Reflection (DPDP Act 2023 Sec 6 + Sec 9)
  const VisionPhotoSchema = z.object({
    slot: z.enum(['left_palm', 'right_palm', 'face_photo']),
    mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
    dataBase64: z.string().min(16).max(2_500_000),
  });

  app.post('/api/vision/reading', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) return;
    const parsed = z.object({
      deviceIdHash: z.string().min(4).max(128).default('web-session'),
      dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      tob: z.string().optional().nullable(),
      latitude: z.number().min(-90).max(90).optional(),
      longitude: z.number().min(-180).max(180).optional(),
      ianaTimezone: z.string().optional(),
      question: z.string().min(3).max(600),
      locale: z.string().default('en-IN'),
      dpdpConsentAccepted: z.boolean(),
      photos: z.array(VisionPhotoSchema).max(3).default([]),
    }).safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });

    let chart;
    try {
      chart = calculateVedicChart({
        dob: parsed.data.dob,
        tob: parsed.data.tob || '09:30',
        latitude: parsed.data.latitude ?? 28.6139,
        longitude: parsed.data.longitude ?? 77.209,
        ianaTimezone: parsed.data.ianaTimezone ?? 'Asia/Kolkata',
      });
    } catch {
      chart = undefined;
    }

    const result = await processVisionReading(store, {
      user,
      deviceIdHash: parsed.data.deviceIdHash,
      dob: parsed.data.dob,
      tob: parsed.data.tob,
      question: parsed.data.question,
      locale: parsed.data.locale,
      dpdpConsentAccepted: parsed.data.dpdpConsentAccepted,
      photos: parsed.data.photos,
      chart,
    });
    return reply.code(result.status).send(result.body);
  });

  app.post('/api/vision/consent/withdraw', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) return;
    const locale = ((req.body ?? {}) as { locale?: string }).locale || user.preferredLanguage;
    const logId = randomUUID();
    store.dpdpConsentLogs.push({
      id: logId,
      userId: user.id,
      purposeCode: 'palm_face_vision_reading',
      action: 'withdrawn',
      locale,
      policyVersion: VISION_POLICY_VERSION,
      createdAt: new Date().toISOString(),
    });
    return {
      ok: true,
      consentLogId: logId,
      ephemeralPurged: true,
      message: 'DPDP Section 6 consent withdrawn and all ephemeral visual inputs purged immediately.',
    };
  });

  // Hybrid Voice Router (Sarvam IN + ElevenAgents US/UK, Burst OFF)
  app.post('/api/voice/session', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) return;
    const body = z.object({ language: z.string().default('en-US') }).safeParse(req.body ?? {});
    const res = voice.startSession(user, body.success ? body.data.language : 'en-US');
    return res.allowed ? res : reply.code(403).send(res);
  });

  app.post('/api/voice/end', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) return;
    const body = z.object({ sessionId: z.string().uuid(), connectedSec: z.number().min(0).max(3600) }).safeParse(req.body);
    if (!body.success) return reply.code(400).send({ error: body.error.flatten() });
    const ended = await voice.endSession(body.data.sessionId, body.data.connectedSec);
    if (!ended) return reply.code(404).send({ error: 'Active session not found' });
    return ended;
  });

  // Master Scholars & 1:1 Non-Recorded Sessions
  app.get('/api/scholars', async () => ({
    scholars: Array.from(store.scholars.values()).filter((s) => s.approvalStatus === 'approved'),
  }));

  app.post('/api/scholars/apply', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) return;
    const body = z.object({
      displayName: z.string().min(2).max(100),
      bio: z.string().max(600),
      disciplines: z.array(z.string()).min(1),
      languages: z.array(z.string()).min(1),
      experienceYears: z.number().min(0).max(70),
      panNumber: z.string().min(10).max(10),
      ndaAccepted: z.literal(true),
    }).safeParse(req.body);
    if (!body.success) return reply.code(400).send({ error: body.error.flatten() });
    const panEncryptedHex = encryptField(body.data.panNumber).toString('hex');
    const scholar = {
      id: randomUUID(),
      displayName: body.data.displayName,
      bio: body.data.bio,
      disciplines: body.data.disciplines,
      languages: body.data.languages,
      experienceYears: body.data.experienceYears,
      sessionFeeInr: 5000,
      sessionFeeUsd: 120,
      avgRating: 0,
      approvalStatus: 'submitted' as const,
      panEncryptedHex,
      ndaSignedAt: new Date().toISOString(),
    };
    store.scholars.set(scholar.id, scholar);
    return reply.code(201).send({ id: scholar.id, approvalStatus: scholar.approvalStatus, ndaSignedAt: scholar.ndaSignedAt });
  });

  app.post('/api/sessions/book', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) return;
    const body = z.object({ scholarId: z.string().uuid(), note: z.string().max(400).optional() }).safeParse(req.body);
    if (!body.success) return reply.code(400).send({ error: body.error.flatten() });
    const scholar = store.scholars.get(body.data.scholarId);
    if (!scholar || scholar.approvalStatus !== 'approved') return reply.code(404).send({ error: 'Scholar not found' });

    const poaching = body.data.note ? detectPoachingAttempt(body.data.note) : false;
    if (poaching) {
      store.moderationEvents.unshift({ id: randomUUID(), userId: user.id, channel: 'session_1to1', category: 'poaching', actionTaken: 'flagged', createdAt: new Date().toISOString() });
    }

    const order = billing.createOrder(user, 'session_1to1', 'web_razorpay', 'INR');
    await billing.captureOrder(order.id, `sess_${randomUUID().slice(0, 10)}`);

    const gross = scholar.sessionFeeInr;
    const scholarShare = Number((gross * 0.5).toFixed(2));
    const platformShare = Number((gross - scholarShare).toFixed(2));
    const session = {
      id: randomUUID(),
      userId: user.id,
      scholarId: scholar.id,
      grossInr: gross,
      scholarEarningInr: scholarShare,
      platformShareInr: platformShare,
      holdUntil: new Date(Date.now() + 7 * 86400000).toISOString(),
      isRecorded: false as const,
      status: 'scheduled',
    };
    store.scholarSessions.push(session);
    await budget.recordSpend('scholar_payouts', scholarShare);
    return reply.code(201).send({ session, invoiceNumber: order.invoiceNumber, flaggedPoaching: poaching });
  });

  // Billing Orders & Idempotent Webhooks
  app.post('/api/billing/order', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) return;
    const body = z.object({
      itemType: z.enum(['starter_monthly', 'pro_monthly', 'pro_annual', 'session_1to1', 'private_circle_annual', 'blueprint_pdf']),
      platform: z.enum(['web_razorpay', 'web_wire', 'ios_iap', 'android_iap']).default('web_razorpay'),
      currency: z.enum(['INR', 'USD']).default('INR'),
    }).safeParse(req.body);
    if (!body.success) return reply.code(400).send({ error: body.error.flatten() });
    try {
      const order = billing.createOrder(user, body.data.itemType, body.data.platform, body.data.currency);
      return reply.code(201).send(order);
    } catch (err) {
      return reply.code(403).send({ error: (err as Error).message });
    }
  });

  app.post('/api/billing/mock-capture', async (req, reply) => {
    if (ENV.billingMode === 'live') return reply.code(403).send({ error: 'Disabled in live billing mode' });
    const body = z.object({ orderId: z.string().uuid(), gatewayRef: z.string().min(4) }).safeParse(req.body);
    if (!body.success) return reply.code(400).send({ error: body.error.flatten() });
    try {
      return await billing.captureOrder(body.data.orderId, body.data.gatewayRef);
    } catch (err) {
      return reply.code(404).send({ error: (err as Error).message });
    }
  });

  // DPDP Rights Portal
  app.post('/api/dpdp/rights', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) return;
    const parsed = DpdpRightsRequestSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const item = {
      id: randomUUID(),
      userId: user.id,
      requestType: parsed.data.requestType,
      details: parsed.data.details,
      slaDueAt: new Date(Date.now() + 90 * 86400000).toISOString(),
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    store.dpdpRightsRequests.unshift(item);
    return reply.code(201).send(item);
  });

  // Admin Command Center & Budget Watchdog
  app.get('/api/admin/dashboard', async (req, reply) => {
    const admin = requireAdmin(req, reply);
    if (!admin) return;
    return {
      digest: budget.getMarginDigest(),
      featureFlags: store.featureFlags,
      budgetGuardrails: Array.from(store.budgetGuardrails.values()),
      recentAlerts: store.budgetAlertLogs.slice(0, 10),
      funnelCount: store.funnelEvents.length,
      openSafetyReports: store.safetyReports.filter((r) => r.status === 'open').length,
      moderationCount: store.moderationEvents.length,
      dpdpRequestsOpen: store.dpdpRightsRequests.filter((r) => r.status === 'open').length,
      activeElevenConcurrent: store.activeElevenConcurrent,
    };
  });

  app.get('/api/admin/margin-digest', async () => budget.getMarginDigest());

  app.patch('/api/admin/budget/:key', async (req, reply) => {
    const admin = requireAdmin(req, reply);
    if (!admin) return;
    const key = BudgetCategorySchema.safeParse((req.params as { key: string }).key);
    const body = z.object({ monthlyCapInr: z.number().positive() }).safeParse(req.body);
    if (!key.success || !body.success) return reply.code(400).send({ error: 'Invalid input' });
    const row = store.budgetGuardrails.get(key.data)!;
    row.monthlyCapInr = body.data.monthlyCapInr;
    store.auditLogs.push({ id: randomUUID(), adminId: admin.id, action: 'update_budget_cap', targetType: 'budget_guardrails', targetId: key.data, createdAt: new Date().toISOString() });
    return row;
  });

  app.post('/api/admin/budget/test-alert', async (req, reply) => {
    const admin = requireAdmin(req, reply);
    if (!admin) return;
    const body = z.object({ categoryKey: BudgetCategorySchema.default('ai_voice') }).safeParse(req.body ?? {});
    const key = body.success ? body.data.categoryKey : 'ai_voice';
    const payload = await budget.sendTestAlert(key);
    return { ok: true, payload };
  });

  app.patch('/api/admin/config/:key', async (req, reply) => {
    const admin = requireAdmin(req, reply);
    if (!admin) return;
    const key = (req.params as { key: string }).key as keyof typeof store.featureFlags;
    const body = z.object({ enabled: z.boolean() }).safeParse(req.body);
    if (!(key in store.featureFlags) || !body.success) return reply.code(400).send({ error: 'Invalid flag' });
    store.featureFlags[key] = body.data.enabled;
    store.auditLogs.push({ id: randomUUID(), adminId: admin.id, action: `toggle_${key}`, targetType: 'app_config', targetId: key, createdAt: new Date().toISOString() });
    return { featureFlags: store.featureFlags };
  });

  return { app, store, budget, voice, ai, billing };
}
