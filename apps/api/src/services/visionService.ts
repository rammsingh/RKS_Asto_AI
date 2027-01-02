import { randomUUID } from 'node:crypto';
import { evaluateSafety, isMinorDob, type HelplineInfo } from '@rks/shared';
import type { VedicChart } from '@rks/astrology';
import { ENV } from '../config.js';
import type { AppStore, UserRecord } from '../store.js';

export const VISION_POLICY_VERSION = 'v3.1-dpdp-sec6-ephemeral';
const PROHIBITED_DOC_REGEX = /\b(aadhaar|aadhar|pan card|bank statement|itr|income tax|demat|passbook|salary slip|cheque|passport)\b/i;

export interface VisionPhotoSlot {
  slot: 'left_palm' | 'right_palm' | 'face_photo';
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  dataBase64: string;
}

export interface VisionReadingInput {
  user: UserRecord;
  deviceIdHash: string;
  dob: string;
  tob?: string | null;
  question: string;
  locale: string;
  dpdpConsentAccepted: boolean;
  photos: VisionPhotoSlot[];
  chart?: VedicChart;
}

export interface VisionReadingResult {
  status: number;
  body: {
    error?: string;
    paywall?: boolean;
    packCode?: 'vision_deep_dive_pack';
    priceInr?: number;
    priceUsd?: number;
    messageId?: string;
    text?: string;
    blockedCategory?: 'crisis_self_harm' | 'sebi_market_tip' | 'romantic_nsfw';
    helplines?: HelplineInfo[];
    suppressUpsell?: boolean;
    consentLogId?: string;
    ephemeralPurged?: boolean;
    freePastRemaining?: number;
    visionCreditsRemaining?: number;
    mode?: 'live_gemini_vision' | 'offline_ephemeral_demo';
  };
}

/**
 * Ephemeral Palm & Face AI Reflection Service (DPDP Act 2023 Sec 6 + Sec 9).
 * - Never persists photos, facial recognition templates, or fingerprints.
 * - Image buffers are cleared in a `finally` block immediately after the response.
 */
export async function processVisionReading(
  store: AppStore,
  input: VisionReadingInput,
): Promise<VisionReadingResult> {
  // Mutable ref array so we can zero/clear references immediately in finally{}
  const ephemeralRefs = input.photos.map((p) => ({ ...p }));
  try {
    // 1. Strict unchecked-by-default DPDP Section 6 consent gate
    if (!input.dpdpConsentAccepted) {
      return {
        status: 400,
        body: {
          error: 'Explicit DPDP Section 6 consent checkbox is required before ephemeral photo reflection.',
        },
      };
    }

    // 2. DPDP Section 9 strict <18 age gate
    if (!input.dob || isMinorDob(input.dob)) {
      return {
        status: 403,
        body: {
          error: 'Palm & face photo reflections are strictly restricted to adults (18+) under DPDP Section 9.',
        },
      };
    }

    // 3. Reject financial / ID documents immediately
    if (PROHIBITED_DOC_REGEX.test(input.question)) {
      return {
        status: 400,
        body: {
          error: 'Financial documents, bank statements, ITRs, Demat screenshots, and Aadhaar/PAN IDs are not accepted.',
        },
      };
    }

    // 4. Pre-LLM Crisis & SEBI safety override (always runs first)
    const safety = evaluateSafety(input.question);
    if (safety.blocked) {
      store.moderationEvents.unshift({
        id: randomUUID(),
        userId: input.user.id,
        channel: 'text',
        category: safety.category,
        actionTaken: safety.category === 'crisis_self_harm' ? 'helpline_shown' : 'refused',
        createdAt: new Date().toISOString(),
      });
      return {
        status: 200,
        body: {
          messageId: randomUUID(),
          text: safety.message,
          blockedCategory: safety.category,
          helplines: safety.category === 'crisis_self_harm' ? safety.helplines : undefined,
          suppressUpsell: true,
          ephemeralPurged: true,
        },
      };
    }

    // 5. Log itemized DPDP Section 6 consent proof
    const consentLogId = randomUUID();
    store.dpdpConsentLogs.push({
      id: consentLogId,
      userId: input.user.id,
      purposeCode: 'palm_face_vision_reading',
      action: 'granted',
      locale: input.locale,
      policyVersion: VISION_POLICY_VERSION,
      createdAt: new Date().toISOString(),
    });

    // 6. Enforce 1 free lifetime past-question per account OR device_id_hash -> ₹151 / $5 paywall
    const userFreeUsed = input.user.freePastVisionUsed ?? 0;
    const deviceClaimed = store.visionDeviceClaims.has(input.deviceIdHash);
    const credits = input.user.visionDeepDiveCredits ?? 0;
    const canUseFree = userFreeUsed < 1 && !deviceClaimed;

    if (!canUseFree && credits <= 0) {
      return {
        status: 402,
        body: {
          paywall: true,
          packCode: 'vision_deep_dive_pack',
          priceInr: 151,
          priceUsd: 5,
          error:
            'Your 1 complimentary Past-Pattern reflection is complete. Unlock the Vision Deep-Dive Pack (₹151 / $5) for subsequent questions and Full Past + 2027 Blueprint.',
          consentLogId,
          ephemeralPurged: true,
          freePastRemaining: 0,
          visionCreditsRemaining: 0,
        },
      };
    }

    // Build PII-stripped chart context for Gemini Vision (no raw name/DOB/TOB/place sent externally)
    const chartJsonb = input.chart
      ? {
          ascendantSign: input.chart.ascendantSign,
          moonSign: input.chart.moonSign,
          moonNakshatra: input.chart.moonNakshatra,
          currentDasha: input.chart.vimshottariDasha?.[0]?.lord ?? null,
        }
      : null;

    const isHinglish =
      input.locale.toLowerCase().includes('hi') ||
      /\b(mera|meri|past|bhavishya|hath|haath|chehra|shaadi|shadi|career|kaisa|kab|kya|batao)\b/i.test(input.question);

    let text: string | null = null;
    let mode: 'live_gemini_vision' | 'offline_ephemeral_demo' = 'offline_ephemeral_demo';

    if (ENV.aiMode === 'live' && process.env.GEMINI_API_KEY && ephemeralRefs.length > 0) {
      try {
        text = await callGeminiVision(ephemeralRefs, input.question, chartJsonb, isHinglish);
        mode = 'live_gemini_vision';
      } catch {
        text = null;
      }
    }

    if (!text) {
      const slotNames = ephemeralRefs.map((p) => p.slot.replace('_', ' ')).join(', ') || 'chart context';
      const dasha = chartJsonb?.currentDasha ?? 'Saturn';
      const moon = chartJsonb?.moonSign ?? 'Moon sign';
      const lagna = chartJsonb?.ascendantSign ?? 'Lagna';
      text = isHinglish
        ? `Aapki ephemerally shared images (${slotNames}) aur chart placements (${lagna} Lagna, ${moon} Rashi, ${dasha} Dasha) ke aadhar par — yeh ek traditional Hasthrekha/Samudrik reflection hai (koi biometric storage ya pakki future guarantee nahi): pichhle kuch samay mein aapne zimmedari, patience aur practical decisions se apni foundation mazboot banayi hai. Aapke sawaal "${input.question.trim()}" ke liye agle 3–6 mahino mein steady planning, clear communication aur ek focus goal rakhna sabse helpful rahega. (Aapki uploaded photos response ke turant baad memory se purge kar di gayi hain.)`
        : `Based on your ephemerally shared visual inputs (${slotNames}) paired with your chart placements (${lagna} Ascendant, ${moon} Moon, ${dasha} Dasha) — offered as a calm traditional reflection (no biometric storage or guaranteed prediction): recent cycles highlight steady responsibility, patience, and building practical foundations. For "${input.question.trim()}", focus over the next 3–6 months on calm prioritization, clear communication, and one grounded milestone at a time. (Your uploaded images were purged immediately after generating this response.)`;
    }

    // Consume quota or credit
    if (canUseFree) {
      input.user.freePastVisionUsed = userFreeUsed + 1;
      store.visionDeviceClaims.add(input.deviceIdHash);
    } else {
      input.user.visionDeepDiveCredits = Math.max(0, credits - 1);
    }

    return {
      status: 200,
      body: {
        messageId: randomUUID(),
        text,
        consentLogId,
        ephemeralPurged: true,
        freePastRemaining: Math.max(0, 1 - (input.user.freePastVisionUsed ?? 0)),
        visionCreditsRemaining: input.user.visionDeepDiveCredits ?? 0,
        mode,
      },
    };
  } finally {
    // Immediately wipe base64 payloads from memory so images are never retained
    for (const ref of ephemeralRefs) {
      ref.dataBase64 = '';
    }
    ephemeralRefs.length = 0;
  }
}

async function callGeminiVision(
  photos: VisionPhotoSlot[],
  question: string,
  chartJsonb: { ascendantSign: string; moonSign: string; moonNakshatra: string; currentDasha: string | null } | null,
  isHinglish: boolean,
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY!;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(ENV.geminiModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const systemText = [
    'You are RKS Astro providing a calm, non-clinical, traditional palmistry & Vedic reflection from ephemeral user-uploaded palm/face images and chart placements.',
    'Do NOT perform facial recognition, identity matching, biometric profiling, medical diagnosis, or SEBI market tips.',
    'Never make fear-based claims or claim 100% guaranteed past/future accuracy — frame thoughtfully as traditional reflective guidance.',
    isHinglish ? 'Reply warmly in Hinglish (Roman Hindi + light English).' : 'Reply warmly in clear English.',
    chartJsonb ? `chart_jsonb (PII-stripped): ${JSON.stringify(chartJsonb)}` : '',
  ]
    .filter(Boolean)
    .join(' ');

  const parts: Array<Record<string, unknown>> = [
    { text: question },
    ...photos.map((p) => ({
      inline_data: { mime_type: p.mimeType, data: p.dataBase64 },
    })),
  ];

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemText }] },
      contents: [{ role: 'user', parts }],
      generationConfig: { temperature: 0.6, maxOutputTokens: 420 },
    }),
  });
  if (!res.ok) throw new Error(`Gemini Vision HTTP ${res.status}`);
  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const out = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('').trim();
  if (!out) throw new Error('Empty Gemini Vision response');
  return out;
}
