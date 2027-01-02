import { randomUUID } from 'node:crypto';
import type { BudgetCategory, TierCode } from '@rks/shared';
import type { VedicChart } from '@rks/astrology';
import { ENV } from './config.js';

export type Role = 'user' | 'scholar' | 'rm_lead' | 'scholar_ops' | 'finance' | 'legal_dpo' | 'super_admin';
export type ViewMode = 'member' | 'scholar' | 'concierge' | 'ops' | 'admin';

export const ALL_VIEW_MODES: ViewMode[] = ['member', 'scholar', 'concierge', 'ops', 'admin'];

export interface AccessRequestRecord {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  requestedModes: ViewMode[];
  reason?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  reviewedAt?: string;
}

export interface TierEntitlement {
  tierCode: TierCode;
  displayName: string;
  monthlyPriceInr: number;
  annualPriceInr: number;
  monthlyPriceUsd: number;
  annualPriceUsd: number;
  monthlyChatLimit: number;
  isLifetimeChatCap: boolean;
  monthlyAiVoiceSec: number;
  maxVaultProfiles: number;
  hasDedicatedRm: boolean;
  voiceProviderRule: 'none' | 'sarvam_in_eleven_gl' | 'hybrid_65_35' | 'sarvam_only';
}

export const SUPER_ADMIN_EMAILS = ['ramakant1352@gmail.com', 'director@rksglobal.co.in'];
export const SUPER_ADMIN_PHONES = ['9654946353'];

export interface UserRecord {
  id: string;
  googleUid?: string;
  appleSub?: string;
  email: string;
  phone?: string;
  fullName: string;
  role: Role;
  tierCode: TierCode;
  countryCode: string;
  currency: 'INR' | 'USD';
  preferredLanguage: string;
  lifetimeChatUsed: number;
  monthlyChatUsed: number;
  monthlyVoiceSecUsed: number;
  freePastVisionUsed?: number;
  visionDeepDiveCredits?: number;
  age18ConfirmedAt?: string;
  consentAcceptedAt?: string;
  marketingOptIn: boolean;
  isBlocked: boolean;
  allowedModes: ViewMode[];
  activeMode: ViewMode;
  deletionRequestedAt?: string;
  createdAt: string;
}

export interface VaultProfile {
  id: string;
  userId: string;
  profileName: string;
  relationTag: string;
  dob: string;
  tob?: string | null;
  isTimeUnknown: boolean;
  birthPlace: string;
  latitude: number;
  longitude: number;
  ianaTimezone: string;
  chart: VedicChart;
  isMinor: boolean;
  thirdPartyConsentAt?: string;
  guardianConfirmedAt?: string;
  createdAt: string;
}

export interface AgentRecord {
  id: string;
  slug: string;
  displayName: string;
  specialty: string;
  agentMode: 'astro' | 'clarity' | 'hybrid';
  requiresKundli: boolean;
  systemPrompt: string;
  voiceProviderPref: 'sarvam' | 'elevenlabs';
  supportedLanguages: string[];
  isActive: boolean;
}

export interface BudgetGuardrail {
  categoryKey: BudgetCategory;
  displayName: string;
  monthlyCapInr: number;
  warnPct: number;
  criticalPct: number;
  currentSpendInr: number;
  autoActionMode: 'none' | 'route_sarvam_only' | 'compact_context' | 'manual_review';
  lastAlertLevel: 'ok' | 'warn_70' | 'crit_85' | 'cap_100';
  lastAlertAt?: string;
  billingMonth: string; // YYYY-MM-01
}

export interface BudgetAlertLog {
  id: string;
  categoryKey: BudgetCategory;
  alertLevel: 'warn_70' | 'crit_85' | 'cap_100';
  spendInr: number;
  capInr: number;
  pctUsed: number;
  channelsSent: string[];
  actionApplied: string;
  createdAt: string;
}

export interface ScholarRecord {
  id: string;
  displayName: string;
  bio: string;
  disciplines: string[];
  languages: string[];
  experienceYears: number;
  sessionFeeInr: number;
  sessionFeeUsd: number;
  avgRating: number;
  totalSessions?: number;
  availability?: 'online' | 'busy' | 'scheduled';
  verified?: boolean;
  approvalStatus: 'submitted' | 'approved' | 'rejected' | 'suspended';
  panEncryptedHex?: string;
  ndaSignedAt?: string;
}

export interface BillingOrder {
  id: string;
  userId: string;
  invoiceNumber: string;
  itemType: string;
  platform: string;
  baseAmount: number;
  gstAmount: number;
  totalAmount: number;
  currency: 'INR' | 'USD';
  isExportLut: boolean;
  gatewayRef: string;
  status: 'pending' | 'captured' | 'failed' | 'refunded';
  createdAt: string;
}

export function currentMonthStart(d = new Date()): string {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-01`;
}

export class AppStore {
  tiers = new Map<TierCode, TierEntitlement>();
  users = new Map<string, UserRecord>();
  deviceClaims = new Map<string, string>(); // deviceIdHash -> userId
  visionDeviceClaims = new Set<string>(); // deviceIdHash that claimed 1 free past vision question
  vault = new Map<string, VaultProfile>();
  agents = new Map<string, AgentRecord>();
  messages: Array<{ id: string; userId: string; agentSlug: string; sender: string; text: string; createdAt: string; estCostInr: number }> = [];
  safetyReports: Array<{ id: string; userId: string; messageId?: string | null; reasonCode: string; notes?: string; status: string; createdAt: string }> = [];
  moderationEvents: Array<{ id: string; userId: string; channel: string; category: string; actionTaken: string; createdAt: string }> = [];
  voiceSessions: Array<{ id: string; userId: string; provider: string; maxAllowedSec: number; connectedSec: number; estCostInr: number; status: string }> = [];
  scholars = new Map<string, ScholarRecord>();
  scholarSessions: Array<{ id: string; userId: string; scholarId: string; grossInr: number; scholarEarningInr: number; platformShareInr: number; holdUntil: string; isRecorded: false; status: string }> = [];
  orders = new Map<string, BillingOrder>();
  processedGatewayRefs = new Set<string>();
  funnelEvents: Array<{ id: string; userId: string; fromStage: string; toStage: string; triggerReason: string; revenueInr: number; createdAt: string }> = [];
  budgetGuardrails = new Map<BudgetCategory, BudgetGuardrail>();
  budgetAlertLogs: BudgetAlertLog[] = [];
  dpdpConsentLogs: Array<{ id: string; userId: string; purposeCode: string; action: 'granted' | 'withdrawn'; locale?: string; policyVersion?: string; createdAt: string }> = [];
  dpdpRightsRequests: Array<{ id: string; userId: string; requestType: string; details?: string; slaDueAt: string; status: string; createdAt: string }> = [];
  accessRequests: AccessRequestRecord[] = [];
  chartNotes: Array<{
    id: string;
    ownerUserId: string;
    authorUserId: string;
    authorRole: 'owner' | 'scholar';
    title: string;
    encryptedPayload: Buffer;
    createdAt: string;
  }> = [];
  auditLogs: Array<{ id: string; adminId: string; action: string; targetType: string; targetId?: string; createdAt: string }> = [];
  featureFlags = {
    enable_stage4_retainer: ENV.enableStage4Retainer,
    enable_blueprint_pdf: ENV.enableBlueprintPdf,
    kill_switch_voice: false,
    kill_switch_ai_chat: false,
  };
  activeElevenConcurrent = 0;
  invoiceSeq = 0;

  constructor() {
    this.seed();
  }

  nextInvoiceNumber(): string {
    this.invoiceSeq += 1;
    return `RKS/26-27/${String(this.invoiceSeq).padStart(5, '0')}`;
  }

  private seed(): void {
    const tierList: TierEntitlement[] = [
      { tierCode: 'free', displayName: 'Free Discovery', monthlyPriceInr: 0, annualPriceInr: 0, monthlyPriceUsd: 0, annualPriceUsd: 0, monthlyChatLimit: 5, isLifetimeChatCap: true, monthlyAiVoiceSec: 0, maxVaultProfiles: 1, hasDedicatedRm: false, voiceProviderRule: 'none' },
      { tierCode: 'starter', displayName: 'Starter Clarity', monthlyPriceInr: 199, annualPriceInr: 1990, monthlyPriceUsd: 4.99, annualPriceUsd: 49.9, monthlyChatLimit: 40, isLifetimeChatCap: false, monthlyAiVoiceSec: 180, maxVaultProfiles: 3, hasDedicatedRm: false, voiceProviderRule: 'sarvam_in_eleven_gl' },
      { tierCode: 'pro', displayName: 'Pro Executive', monthlyPriceInr: 699, annualPriceInr: 5999, monthlyPriceUsd: 19.99, annualPriceUsd: 179, monthlyChatLimit: 100, isLifetimeChatCap: false, monthlyAiVoiceSec: 900, maxVaultProfiles: 25, hasDedicatedRm: false, voiceProviderRule: 'sarvam_in_eleven_gl' },
      { tierCode: 'private_circle', displayName: 'Private Circle', monthlyPriceInr: 5000, annualPriceInr: 60000, monthlyPriceUsd: 100, annualPriceUsd: 1200, monthlyChatLimit: 150, isLifetimeChatCap: false, monthlyAiVoiceSec: 1800, maxVaultProfiles: 100, hasDedicatedRm: true, voiceProviderRule: 'hybrid_65_35' },
    ];
    for (const t of tierList) this.tiers.set(t.tierCode, t);

    const agentList: AgentRecord[] = [
      { id: randomUUID(), slug: 'vedic-guru-aarav', displayName: 'Guru Aarav', specialty: 'Vedic Chart & Life Timing', agentMode: 'astro', requiresKundli: true, systemPrompt: 'Grounded Vedic astrology guide. Zero fear, zero SEBI market tips.', voiceProviderPref: 'sarvam', supportedLanguages: ['en-US', 'en-GB', 'hi-IN', 'gu', 'mr-IN', 'ta-IN', 'te-IN'], isActive: true },
      { id: randomUUID(), slug: 'career-guide-dev', displayName: 'Coach Dev', specialty: 'Career, Business & Decisions', agentMode: 'hybrid', requiresKundli: true, systemPrompt: 'Executive career & decision guide. Zero stock/IPO/crypto advice.', voiceProviderPref: 'elevenlabs', supportedLanguages: ['en-US', 'en-GB', 'hi-IN'], isActive: true },
      { id: randomUUID(), slug: 'positive-saathi', displayName: 'RKS Saathi', specialty: 'Positive Mindset & Everyday Clarity', agentMode: 'clarity', requiresKundli: false, systemPrompt: 'Warm, non-romantic AI wellness companion. 3-step Positive Frame. Not a therapist.', voiceProviderPref: 'sarvam', supportedLanguages: ['en-US', 'en-GB', 'hi-IN', 'hinglish', 'mr-IN', 'ta-IN'], isActive: true },
      { id: randomUUID(), slug: 'vastu-meera', displayName: 'Meera', specialty: 'Space Harmony & Tarot Reflection', agentMode: 'astro', requiresKundli: false, systemPrompt: 'Serene Vastu & Tarot reflection guide. No fear or costly rituals.', voiceProviderPref: 'elevenlabs', supportedLanguages: ['en-US', 'en-GB', 'hi-IN'], isActive: true },
    ];
    for (const a of agentList) this.agents.set(a.slug, a);

    const bm = currentMonthStart();
    const guardrails: Array<[BudgetCategory, string, number, number]> = [
      ['ai_text', 'AI Text (Gemini 3.5 Flash-Lite)', 30000, 17745],
      ['ai_voice', 'AI Voice (Sarvam + ElevenAgents)', 135000, 107906],
      ['payment_fees', 'Payment & Store Fees', 300000, 246971],
      ['paid_ads', 'Paid Acquisition & Retargeting', 500000, 450000],
      ['infra_sec', 'Infrastructure, Backups & Security', 85000, 65000],
      ['scholar_payouts', 'Master Scholar Payouts & Reviews', 850000, 760931],
    ];
    for (const [k, name, cap] of guardrails) {
      this.budgetGuardrails.set(k, {
        categoryKey: k,
        displayName: name,
        monthlyCapInr: cap,
        warnPct: 70,
        criticalPct: 85,
        currentSpendInr: 0,
        autoActionMode: 'none',
        lastAlertLevel: 'ok',
        billingMonth: bm,
      });
    }

    const scholarList: ScholarRecord[] = [
      { id: randomUUID(), displayName: 'Acharya Raghavendra Shastri', bio: '18+ years in Parashari Vedic astrology, life milestones, and Vimshottari Dasha timing.', disciplines: ['Vedic / Parashari', 'Prashna'], languages: ['Hindi', 'English', 'Sanskrit'], experienceYears: 18, sessionFeeInr: 5000, sessionFeeUsd: 120, avgRating: 4.9, totalSessions: 412, availability: 'online', verified: true, approvalStatus: 'approved', ndaSignedAt: new Date().toISOString() },
      { id: randomUUID(), displayName: 'Dr. Kavita Nair', bio: 'Specialist in KP astrology, Vastu harmony, and calm executive transition planning.', disciplines: ['KP Astrology', 'Vastu Shastra'], languages: ['English', 'Malayalam', 'Hindi'], experienceYears: 14, sessionFeeInr: 5000, sessionFeeUsd: 120, avgRating: 4.8, totalSessions: 289, availability: 'online', verified: true, approvalStatus: 'approved', ndaSignedAt: new Date().toISOString() },
      { id: randomUUID(), displayName: 'Meera Kulkarni', bio: 'Compassionate guidance using Tarot reflection, Numerology, and family harmony coaching.', disciplines: ['Tarot', 'Numerology'], languages: ['Marathi', 'Hindi', 'English'], experienceYears: 11, sessionFeeInr: 3500, sessionFeeUsd: 85, avgRating: 4.7, totalSessions: 196, availability: 'busy', verified: true, approvalStatus: 'approved', ndaSignedAt: new Date().toISOString() },
      { id: randomUUID(), displayName: 'Pt. Subramanian Iyer', bio: 'Trusted South & North Indian Vedic timing expert focused on career and marriage compatibility.', disciplines: ['Vedic / Parashari', 'KP Astrology'], languages: ['Tamil', 'English', 'Gujarati'], experienceYears: 22, sessionFeeInr: 6500, sessionFeeUsd: 150, avgRating: 4.9, totalSessions: 538, availability: 'scheduled', verified: true, approvalStatus: 'approved', ndaSignedAt: new Date().toISOString() },
    ];
    for (const s of scholarList) this.scholars.set(s.id, s);

    if (ENV.nodeEnv !== 'production') {
      const adminId = '00000000-0000-4000-8000-000000000001';
      this.users.set(adminId, {
        id: adminId,
        googleUid: 'dev-google-admin',
        email: 'ramakant1352@gmail.com',
        phone: '9654946353',
        fullName: 'Ramakant Singh (Super Admin)',
        role: 'super_admin',
        tierCode: 'private_circle',
        countryCode: 'IN',
        currency: 'INR',
        preferredLanguage: 'en-IN',
        lifetimeChatUsed: 0,
        monthlyChatUsed: 0,
        monthlyVoiceSecUsed: 0,
        age18ConfirmedAt: new Date().toISOString(),
        consentAcceptedAt: new Date().toISOString(),
        marketingOptIn: false,
        isBlocked: false,
        allowedModes: [...ALL_VIEW_MODES],
        activeMode: 'admin',
        createdAt: new Date().toISOString(),
      });
    }
  }
}
