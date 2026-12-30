import { randomUUID } from 'node:crypto';
import { evaluateSafety, getLocaleStrings, type HelplineInfo } from '@rks/shared';
import { ZODIAC_SIGNS, type VedicChart } from '@rks/astrology';
import { ENV } from '../config.js';
import type { AgentRecord, AppStore, UserRecord } from '../store.js';
import type { BudgetGuardService } from './budgetGuard.js';

export const SHARED_GEMINI_SYSTEM_PREFIX = [
  'You are RKS Astro, a grounded, warm, non-clinical Vedic Astrology & Everyday Clarity Companion.',
  'Never make fear-based claims, medical diagnoses, prescriptions, or guaranteed date predictions.',
  'Never give stock, IPO, F&O, crypto, or gold buy/sell/market-timing advice (SEBI compliance).',
  'Respect the user’s privacy; never ask for bank statements, ITRs, Aadhaar, or financial uploads.',
  'Always respond concisely (3-5 crisp sentences), calmly, and practically in the user’s language or Hinglish style.',
  'Ground every astrological reflection in the deterministic chart_jsonb and IST date provided below.',
].join(' ');

export interface ConversationTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface ChatContext {
  profileName?: string;
  dob?: string;
  tob?: string | null;
  isTimeUnknown?: boolean;
  birthPlace?: string;
  personaName?: string;
  personaSpecialty?: string;
  languageMode?: 'hi-IN' | 'hinglish' | 'en-IN' | 'en-US' | 'en-GB';
  conversationHistory?: ConversationTurn[];
  todayPanchang?: { paksha: string; tithiNumber: number; nakshatra: string; moonSign: string; sunSign: string };
}

export interface ChatReplyResult {
  messageId: string;
  sender: 'assistant' | 'system';
  text: string;
  blockedCategory?: 'crisis_self_harm' | 'sebi_market_tip' | 'romantic_nsfw';
  helplines?: HelplineInfo[];
  suppressUpsell: boolean;
  aiDisclosure: string;
  estCostInr: number;
  remainingMessages: number;
  upgradePrompt?: 'starter' | 'pro' | 'session_1to1';
  offlineFallback?: boolean;
  responseMode?: 'live' | 'offline_demo' | 'offline_fallback';
  chartSummary?: {
    profileName?: string;
    dob?: string;
    ascendantSign: string;
    moonSign: string;
    moonNakshatra: string;
    currentDasha?: string;
  };
  personaUsed?: string;
  languageDetected?: 'hi' | 'hinglish' | 'en';
  systemPromptMeta?: {
    sharedPrefixCached: boolean;
    istDate: string;
    model: string;
    historyTurns?: number;
  };
}

export function detectLanguageStyle(userMessage: string, preferredLanguage: string): 'hi' | 'hinglish' | 'en' {
  if (/[\u0900-\u097F]/.test(userMessage)) return 'hi';
  if (
    /\b(aaj|mera|meri|mere|din|kaisa|kaisi|kab|hogi|hoga|rahega|rahegi|kya|karu|karein|chahiye|shadi|shaadi|naukri|paisa|parivar|ghar|kamra|dishaa?|disha|vastu|upay|mann|zyada|bahut|kal|batao|bataiye|mujhe|apna|apni|kismat|padhai|rishta|pyar)\b/i.test(
      userMessage,
    )
  ) {
    return 'hinglish';
  }
  const pref = preferredLanguage.toLowerCase();
  if (pref === 'hinglish') return 'hinglish';
  if (pref === 'hi' || pref.startsWith('hi-')) return 'hi';
  return 'en';
}

export function formatIstDate(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function buildGeminiSystemPrompt(
  agent: AgentRecord,
  chart: VedicChart | undefined,
  context: ChatContext | undefined,
  langStyle: 'hi' | 'hinglish' | 'en',
  istDate: string,
): { systemPrompt: string; sharedPrefix: string; dynamicSuffix: string } {
  const personaName = context?.personaName || agent.displayName;
  const personaSpecialty = context?.personaSpecialty || agent.specialty;
  // DPDP Privacy-by-Design: send ONLY computed astronomical placements to external LLM (omit raw name/DOB/TOB/place).
  const chartJsonb = chart
    ? {
        ascendantSign: chart.ascendantSign,
        moonSign: chart.moonSign,
        moonNakshatra: chart.moonNakshatra,
        moonPada: chart.moonPada,
        sunSign: chart.sunSign,
        ascendantDeg: Number(chart.ascendantDeg.toFixed(2)),
        currentDasha: chart.vimshottariDasha?.[0]?.lord ?? null,
      }
    : null;

  const langDirective =
    langStyle === 'hi'
      ? 'Reply in natural, warm Hindi (Devanagari).'
      : langStyle === 'hinglish'
      ? 'Reply in natural, warm Hinglish (Roman Hindi + light English).'
      : 'Reply in clear, warm English.';

  const dynamicLines = [
    `[SESSION_CONTEXT]`,
    `Date (IST): ${istDate}`,
    `Persona: ${personaName} | Specialty: ${personaSpecialty} | Mode: ${agent.agentMode}`,
    `Persona Guidance: ${agent.systemPrompt}`,
    `Language Directive: ${langDirective}`,
    chartJsonb
      ? `chart_jsonb: ${JSON.stringify(chartJsonb)}`
      : `chart_jsonb: null (No DOB profile attached yet; give grounded specialty guidance and gently suggest saving DOB in Family Circle.)`,
    context?.todayPanchang
      ? `Today Panchang (IST): ${JSON.stringify(context.todayPanchang)}`
      : '',
  ].filter(Boolean);

  const dynamicSuffix = dynamicLines.join('\n');
  return {
    sharedPrefix: SHARED_GEMINI_SYSTEM_PREFIX,
    dynamicSuffix,
    systemPrompt: `${SHARED_GEMINI_SYSTEM_PREFIX}\n\n${dynamicSuffix}`,
  };
}

export class AiChatService {
  constructor(
    private store: AppStore,
    private budget: BudgetGuardService
  ) {}

  async generateReply(
    user: UserRecord,
    agent: AgentRecord,
    userMessage: string,
    language: string,
    chart?: VedicChart,
    context?: ChatContext,
  ): Promise<ChatReplyResult> {
    const strings = getLocaleStrings(language);
    const langStyle = detectLanguageStyle(userMessage, language);
    const istDate = formatIstDate();
    const personaName = context?.personaName || agent.displayName;
    const personaSpecialty = context?.personaSpecialty || agent.specialty;
    const chartSummary = chart
      ? {
          profileName: context?.profileName || user.fullName,
          dob: context?.dob,
          ascendantSign: chart.ascendantSign,
          moonSign: chart.moonSign,
          moonNakshatra: chart.moonNakshatra,
          currentDasha: chart.vimshottariDasha?.[0]?.lord,
        }
      : undefined;

    if (this.store.featureFlags.kill_switch_ai_chat) {
      return {
        messageId: randomUUID(),
        sender: 'system',
        text: 'AI chat is briefly paused for maintenance. Please try again shortly.',
        suppressUpsell: true,
        aiDisclosure: strings.aiDisclosure,
        estCostInr: 0,
        remainingMessages: 0,
        offlineFallback: true,
        chartSummary,
        personaUsed: personaName,
        languageDetected: langStyle,
      };
    }

    // 1. Pre-LLM safety override (Crisis, SEBI, Romantic/NSFW)
    const check = evaluateSafety(userMessage);
    if (check.blocked) {
      this.store.moderationEvents.unshift({
        id: randomUUID(),
        userId: user.id,
        channel: 'text',
        category: check.category,
        actionTaken: check.category === 'crisis_self_harm' ? 'helpline_shown' : 'refused',
        createdAt: new Date().toISOString(),
      });
      return {
        messageId: randomUUID(),
        sender: 'system',
        text: check.message,
        blockedCategory: check.category,
        helplines: check.category === 'crisis_self_harm' ? check.helplines : undefined,
        suppressUpsell: true,
        aiDisclosure: strings.aiDisclosure,
        estCostInr: 0,
        remainingMessages: this.getRemainingQuota(user),
        chartSummary,
        personaUsed: personaName,
        languageDetected: langStyle,
      };
    }

    // 2. Enforce tier quota
    const tier = this.store.tiers.get(user.tierCode)!;
    const remainingBefore = this.getRemainingQuota(user);
    if (remainingBefore <= 0) {
      this.store.funnelEvents.push({
        id: randomUUID(),
        userId: user.id,
        fromStage: user.tierCode,
        toStage: user.tierCode === 'free' ? 'starter' : 'pro',
        triggerReason: 'chat_quota_hit',
        revenueInr: 0,
        createdAt: new Date().toISOString(),
      });
      return {
        messageId: randomUUID(),
        sender: 'system',
        text:
          user.tierCode === 'free'
            ? 'You have completed your 5 complimentary questions. Continue with Starter Clarity for 40 monthly questions and voice preview.'
            : 'Monthly message quota reached. Upgrade to Pro Executive for 100 monthly questions and extended AI voice.',
        suppressUpsell: false,
        upgradePrompt: user.tierCode === 'free' ? 'starter' : 'pro',
        aiDisclosure: strings.aiDisclosure,
        estCostInr: 0,
        remainingMessages: 0,
        chartSummary,
        personaUsed: personaName,
        languageDetected: langStyle,
      };
    }

    // 3. Direct Gemini 3.5 Flash-Lite prompt assembly (shared cacheable prefix + dynamic chart_jsonb/persona/IST)
    const compactMode = this.store.budgetGuardrails.get('ai_text')?.autoActionMode === 'compact_context';
    const inputTokens = compactMode ? 650 : 1000;
    const cachedTokens = Math.round(inputTokens * 0.6);
    const uncachedTokens = inputTokens - cachedTokens;
    const outputTokens = compactMode ? 85 : 120;
    const estCostUsd = (cachedTokens * 0.03 + uncachedTokens * 0.3 + outputTokens * 2.5) / 1_000_000;
    const estCostInr = Number((estCostUsd * ENV.fxUsdInr).toFixed(4));

    const promptBundle = buildGeminiSystemPrompt(
      agent,
      chart,
      { ...context, personaName, personaSpecialty },
      langStyle,
      istDate,
    );

    let replyText: string | null = null;
    let offlineFallback = false;
    let responseMode: 'live' | 'offline_demo' | 'offline_fallback' = 'offline_demo';
    const historyTurns = (context?.conversationHistory ?? []).slice(-10);

    if (ENV.aiMode === 'live' && process.env.GEMINI_API_KEY) {
      try {
        replyText = await this.callGeminiLive(
          promptBundle.systemPrompt,
          userMessage,
          historyTurns,
          compactMode ? 260 : 420,
        );
        responseMode = 'live';
      } catch {
        offlineFallback = true;
        responseMode = 'offline_fallback';
        replyText = this.buildOfflineFallback(personaName, personaSpecialty, chart, context, langStyle);
      }
    } else {
      responseMode = 'offline_demo';
      replyText = this.buildGroundedReply(agent, userMessage, chart, { ...context, personaName, personaSpecialty }, langStyle);
    }

    if (!replyText) {
      offlineFallback = true;
      responseMode = 'offline_fallback';
      replyText = this.buildOfflineFallback(personaName, personaSpecialty, chart, context, langStyle);
    }

    if (tier.isLifetimeChatCap) user.lifetimeChatUsed += 1;
    else user.monthlyChatUsed += 1;

    const assistantMsgId = randomUUID();
    this.store.messages.push(
      { id: randomUUID(), userId: user.id, agentSlug: agent.slug, sender: 'user', text: userMessage, createdAt: new Date().toISOString(), estCostInr: 0 },
      { id: assistantMsgId, userId: user.id, agentSlug: agent.slug, sender: 'assistant', text: replyText, createdAt: new Date().toISOString(), estCostInr }
    );

    await this.budget.recordSpend('ai_text', estCostInr);

    const remainingAfter = this.getRemainingQuota(user);
    const highIntent = /\b(marriage|career switch|relocat|business launch|new job)\b/i.test(userMessage);
    const upgradePrompt =
      remainingAfter === 0 && user.tierCode === 'free'
        ? 'starter'
        : user.tierCode === 'starter' && remainingAfter <= 10
        ? 'pro'
        : highIntent && (user.tierCode === 'pro' || user.tierCode === 'private_circle')
        ? 'session_1to1'
        : undefined;

    return {
      messageId: assistantMsgId,
      sender: 'assistant',
      text: replyText,
      suppressUpsell: false,
      aiDisclosure: strings.aiDisclosure,
      estCostInr,
      remainingMessages: remainingAfter,
      upgradePrompt,
      offlineFallback,
      responseMode,
      chartSummary,
      personaUsed: personaName,
      languageDetected: langStyle,
      systemPromptMeta: {
        sharedPrefixCached: true,
        istDate,
        model: ENV.geminiModel,
        historyTurns: historyTurns.length,
      },
    };
  }

  getRemainingQuota(user: UserRecord): number {
    const tier = this.store.tiers.get(user.tierCode);
    if (!tier) return 0;
    const used = tier.isLifetimeChatCap ? user.lifetimeChatUsed : user.monthlyChatUsed;
    return Math.max(0, tier.monthlyChatLimit - used);
  }

  private async callGeminiLive(
    systemPrompt: string,
    userMessage: string,
    history: ConversationTurn[],
    maxOutputTokens: number,
  ): Promise<string> {
    const apiKey = process.env.GEMINI_API_KEY;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(ENV.geminiModel)}:generateContent?key=${encodeURIComponent(apiKey!)}`;
    const contents = [
      ...history.map((turn) => ({
        role: turn.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: turn.text }],
      })),
      { role: 'user', parts: [{ text: userMessage }] },
    ];
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { temperature: 0.65, maxOutputTokens },
      }),
    });
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('').trim();
    if (!text) throw new Error('Empty Gemini response');
    return text;
  }

  private buildOfflineFallback(
    personaName: string,
    personaSpecialty: string,
    chart: VedicChart | undefined,
    context: ChatContext | undefined,
    langStyle: 'hi' | 'hinglish' | 'en',
  ): string {
    const nameStr = context?.profileName && context.profileName !== 'Member' ? `${context.profileName}` : '';
    const chartSummary = chart
      ? `${chart.ascendantSign} Lagna, ${chart.moonSign} Moon, ${chart.moonNakshatra}${chart.vimshottariDasha?.[0]?.lord ? `, ${chart.vimshottariDasha[0].lord} Dasha` : ''}`
      : '';

    if (langStyle === 'hi') {
      return `${nameStr ? `${nameStr}, ` : ''}अभी लाइव AI सर्वर से कनेक्शन अस्थायी रूप से धीमा है (${personaName} · ${personaSpecialty})।${chartSummary ? ` आपकी कुंडली (${chartSummary}) लोड है।` : ''} कृपया कुछ क्षण बाद पुनः प्रयास करें या Hub → Free Kundli और Panchang देखें।`;
    }
    if (langStyle === 'hinglish') {
      return `${nameStr ? `${nameStr}, ` : ''}abhi live AI server temporarily offline/slow hai (${personaName} · ${personaSpecialty}).${chartSummary ? ` Aapki kundli (${chartSummary}) loaded hai.` : ''} Kripya thodi der baad dubara try karein, ya tab tak Hub → Free Kundli aur aaj ka Panchang dekhein.`;
    }
    return `${nameStr ? `${nameStr}, ` : ''}our live AI service is temporarily unreachable (${personaName} · ${personaSpecialty}).${chartSummary ? ` Your chart (${chartSummary}) is loaded and ready.` : ''} Please retry in a moment, or explore Hub → Free Kundli and Today's Panchang meanwhile.`;
  }

  private buildGroundedReply(
    agent: AgentRecord,
    userMessage: string,
    chart: VedicChart | undefined,
    context: ChatContext | undefined,
    langStyle: 'hi' | 'hinglish' | 'en',
  ): string {
    const q = userMessage.toLowerCase();
    const isHinglish = langStyle === 'hinglish';
    const isHindi = langStyle === 'hi';
    const personaName = context?.personaName || agent.displayName;
    const personaSpecialty = (context?.personaSpecialty || agent.specialty).toLowerCase();
    const p = context?.todayPanchang;
    const nameStr = context?.profileName && context.profileName !== 'Member' ? `${context.profileName}, ` : '';
    const dobNote = context?.dob ? ` (DOB: ${context.dob})` : '';
    const currentDasha = chart?.vimshottariDasha?.[0]?.lord;
    const prashnaTag = p ? `${p.moonSign} Chandra, ${p.nakshatra}, ${p.paksha} Tithi ${p.tithiNumber}` : '';
    const tobNote =
      context?.isTimeUnknown || !context?.tob
        ? isHinglish || isHindi
          ? ` (Prashna fallback: Exact birth time save nahi hai, isliye Lagna/Dasha approximate hain${prashnaTag ? `; abhi ke Prashna samay (${prashnaTag}) ko saath joda gaya hai` : ''}.)`
          : ` (Prashna fallback: Exact birth time is missing, so Lagna/Dasha are approximate${prashnaTag ? `; current Prashna moment (${prashnaTag}) is included` : ''}.)`
        : '';

    const followUp = personaSpecialty.includes('vastu')
      ? isHinglish || isHindi
        ? ' Kya aap apne main entrance ya work desk ki direction bata sakte hain taaki aur specific suggestion de sakoon?'
        : ' Would you like to share which direction your main entrance or work desk faces for a more specific tip?'
      : personaSpecialty.includes('kp')
      ? isHinglish || isHindi
        ? ' Kya aap kisi ek specific timing window ya event par aur detail chahte hain?'
        : ' Is there a specific event window or decision date you want to explore further?'
      : personaSpecialty.includes('lal kitab')
      ? isHinglish || isHindi
        ? ' Kya aap kisi khaas ghar ya career situation ke liye ek simple zero-cost upay chahte hain?'
        : ' Would you like one simple zero-cost habit focused on your home or career routine?'
      : isHinglish || isHindi
      ? ' Kya aap kisi khaas meeting, decision ya family member ki kundli par aage baat karna chahenge?'
      : ' Would you like to go deeper on a specific decision, upcoming meeting, or a family member’s chart?';

    const chartLead = chart
      ? isHinglish
        ? `${nameStr}aapki kundli${dobNote} ke mutabik (${chart.ascendantSign} Lagna, ${chart.moonSign} Rashi, ${chart.moonNakshatra} Nakshatra${currentDasha ? `, ${currentDasha} Dasha` : ''}) — ${personaName}:${tobNote} `
        : isHindi
        ? `${nameStr}आपकी कुंडली${dobNote} (${chart.ascendantSign} लग्न, ${chart.moonSign} राशि, ${chart.moonNakshatra} नक्षत्र${currentDasha ? `, ${currentDasha} दशा` : ''}) के अनुसार — ${personaName}:${tobNote} `
        : `${nameStr}based on your chart${dobNote} (${chart.ascendantSign} Ascendant, ${chart.moonSign} Moon, ${chart.moonNakshatra}${currentDasha ? `, ${currentDasha} Dasha` : ''}) — ${personaName}:${tobNote} `
      : `${nameStr}${personaName}: `;

    // 1. Stress / Clarity / Calm check FIRST so "stressed at office" gets calm support
    if (agent.agentMode === 'clarity' || /\b(stress|stressed|anxious|tired|overwhelmed|sad|lonely|sleep|tension|mann|restless)\b/i.test(q)) {
      if (isHinglish || isHindi) {
        return `${chartLead}aap abhi jo bhaariapan mehsoos kar rahe hain woh samajh aata hai. Aaj sirf apne pace aur ek chhote shaant kadam par dhyan dein: 2 minute dheemi saans lein, ek glass paani piyein, aur kisi bharosemand dost ya parivaar ke sadasya se halka message share karein.`;
      }
      return `${chartLead}that sounds genuinely heavy to carry right now, and pausing to put it into words is a strong first step. What remains in your control today is your pace and next small choice. Take 2 minutes for slow breathing, drink a glass of water, and consider texting one trusted friend or family member simply to say hello.`;
    }

    // 2. Today / Aaj Ka Din / Tomorrow (real live Chandra Gochar from natal Moon!)
    if (/\b(aaj|today|din kaisa|my day|daily|horoscope|kal ka din|kal kaisa|rashifal)\b/i.test(q)) {
      let transitLine = '';
      if (chart && p) {
        const natalIdx = ZODIAC_SIGNS.indexOf(chart.moonSign as (typeof ZODIAC_SIGNS)[number]);
        const todayIdx = ZODIAC_SIGNS.indexOf(p.moonSign as (typeof ZODIAC_SIGNS)[number]);
        const house = natalIdx >= 0 && todayIdx >= 0 ? ((todayIdx - natalIdx + 12) % 12) + 1 : 0;
        const houseTipsHi: Record<number, string> = {
          1: 'Aaj Chandra aapki hi Rashi mein hai — confidence, clarity aur fresh shuruat ke liye bahut achha din hai.',
          2: 'Aaj parivaar, baatcheet aur planning par dhyan dein; shaant shabd fayda denge.',
          3: 'Aaj chhote goals, meetings aur naye ideas par kaam karne se accha progress milega.',
          4: 'Aaj ghar, sukoon aur mental balance ko priority dein; thoda rest zaroori hai.',
          5: 'Aaj creativity, learning aur positive planning ke liye supportive din hai.',
          6: 'Aaj pending kaam khatam karne aur disciplined routine follow karne ke liye badiya din hai.',
          7: 'Aaj partner, doston aur team ke saath milkar kaam karne se smooth results milenge.',
          8: 'Aaj jaldbaazi se bachein; deep thinking, research aur patience rakhna best rahega.',
          9: 'Aaj kismat, learning aur mentors se baat karne ke liye achha din hai.',
          10: 'Aaj career aur zaroori kaamon mein steady focus rakhne se recognition milega.',
          11: 'Aaj networking, goals review aur purane connections se baat karna faydemand rahega.',
          12: 'Aaj thoda slow down karein, reflection karein aur neend ka dhyan rakhein.',
        };
        const houseTipsEn: Record<number, string> = {
          1: 'Today the Moon transits your natal Moon sign — strong for confidence, calm clarity, and fresh momentum.',
          2: 'Focus on warm family conversations and steady practical planning today.',
          3: 'Great day for communication, short errands, and finishing pending tasks.',
          4: 'Prioritize home comfort, inner calm, and balanced pacing today.',
          5: 'Supportive day for creative thinking, learning, and joyful plans.',
          6: 'Ideal for clearing routine work, organizing tasks, and healthy habits.',
          7: 'Partnerships and teamwork move smoothly with patient listening today.',
          8: 'Avoid rushing decisions; calm reflection and patience serve you best.',
          9: 'Favourable for learning, gratitude, and checking in with mentors.',
          10: 'Strong day for career focus and steady visible progress.',
          11: 'Good day for uplifting conversations, friendships, and long-term goals.',
          12: 'Take a lighter pace today — quiet reflection and good rest restore energy.',
        };
        if (house >= 1 && house <= 12) {
          const vastuNote = personaSpecialty.includes('vastu')
            ? isHinglish
              ? ' Vastu tip: North-East (Ishan) kone ko saaf aur halka roshan rakhein.'
              : ' Vastu tip: keep the North-East corner uncluttered and well-lit today.'
            : '';
          transitLine = isHinglish || isHindi
            ? `Aaj (${p.paksha} Tithi ${p.tithiNumber}, ${p.nakshatra} Nakshatra, ${p.moonSign} Chandra) aapki Rashi se ${house}th house mein hai. ${houseTipsHi[house]}${vastuNote}`
            : `Today (${p.paksha} Tithi ${p.tithiNumber}, ${p.nakshatra} Nakshatra, Moon in ${p.moonSign}) is in the ${house}th house from your natal Moon. ${houseTipsEn[house]}${vastuNote}`;
        }
      }
      if (transitLine) {
        return `${chartLead}${transitLine}${followUp}`;
      }
      if (p) {
        return isHinglish || isHindi
          ? `${nameStr}aaj ka Panchang hai: ${p.paksha} Tithi ${p.tithiNumber}, ${p.nakshatra} Nakshatra, Chandra ${p.moonSign} mein. Personalized daily rashifal ke liye apna DOB Family Circle ya Hub → Free Kundli mein save karein. Aaj ka din steady planning aur shaant baatcheet ke liye accha hai.`
          : `${nameStr}today's Panchang shows ${p.paksha} Tithi ${p.tithiNumber}, ${p.nakshatra} Nakshatra, Moon in ${p.moonSign}. Add your DOB in Family Circle for personalized house-by-house guidance — overall a supportive day for steady focus and calm communication.`;
      }
    }

    // 3. Vastu / Space Harmony (persona-aware for Meera Kulkarni & Vastu questions)
    if (personaSpecialty.includes('vastu') || /\b(vastu|home|house|ghar|room|kamra|direction|disha|entrance|kitchen|bedroom|desk)\b/i.test(q)) {
      if (isHinglish || isHindi) {
        return `${chartLead}Vastu aur ghar ke sukoon ke liye aaj ek aasaan zero-cost upay karein: North-East (Ishan) direction ko saaf, khula aur natural light se bhara rakhein, aur study/work desk ka chehra East ya North ki taraf rakhein. Bina kisi tod-fod ya kharch ke yeh direction balance aapke focus aur shanti ko support karta hai.${followUp}`;
      }
      return `${chartLead}For calm home and workspace harmony, keep the North-East area uncluttered and well-lit, ensure smooth airflow near the main entrance, and face East or North at your study or work desk. Simple, zero-cost order and light often shift energy more effectively than expensive changes.${followUp}`;
    }

    // 4. Marriage / Shaadi / Relationship Harmony (zero fear or guaranteed date claims)
    if (/\b(shadi|shaadi|marriage|marry|wedding|vivah|partner|wife|husband|love|relationship|breakup|rishta|kundli match)\b/i.test(q)) {
      if (isHinglish || isHindi) {
        return `${chartLead}Shaadi aur relationship ke maamle mein 7th house, Venus (Shukra) aur Jupiter (Guru) ki sthiti mahatvapurna hoti hai. Abhi ka samay jaldbaazi se zyada mutual understanding, parivaar ke saath shaant baatcheet aur values match karne ke liye achha hai. Exact kundli milaan ke liye Hub → Matching mein dono Moon signs check karein. (Note: Yeh reflection ke liye guidance hai, koi pakki date guarantee nahi.)`;
      }
      return `${chartLead}For marriage and partnership harmony, Vedic astrology highlights the 7th house, Venus, and Jupiter alongside your Moon sign rhythm. Focus right now on clear communication, shared expectations, and mutual respect rather than rushing a timeline. You can run a 36-Guna compatibility preview inside Hub → Matching or book a 1-to-1 verified scholar for a deeper personal walkthrough.`;
    }

    // 5. Career / Job Switch / Promotion / Business
    if (/\b(career|job|switch|promotion|salary|boss|office|interview|naukri|business|startup|work|resign|company)\b/i.test(q)) {
      if (isHinglish || isHindi) {
        return `${chartLead}Career aur job switch ke liye 10th house (Karma Bhava), Saturn (Shani) aur Sun/Mercury ka balance dekha jata hai. Agle 30 dino mein: (1) apna resume aur 2 key achievements update karein, (2) 3–5 strong interviews ya references line up karein, aur (3) written offer ke bina resign na karein. Yeh samay steady, well-planned move ke liye supportive hai.`;
      }
      return `${chartLead}For career momentum and job transitions, Vedic focus centers on the 10th house, Saturn, Sun, and Mercury. Treat the next 30 days as a structured transition window: (1) sharpen your portfolio around measurable wins, (2) line up interviews and compare role stability vs. growth, and (3) avoid resigning without a signed offer.`;
    }

    // 6. Education / Exams / Study Focus
    if (/\b(exam|study|college|student|padhai|focus|degree|result|upsc|jee|neet|gate)\b/i.test(q)) {
      return isHinglish || isHindi
        ? `${chartLead}Padhai aur exams ke liye Jupiter aur Mercury consistent daily routine ko support karte hain. 45 minute focused study aur 10 minute screen-free break ka rhythm rakhein, shaam ko key notes revise karein aur neend poori lein.`
        : `${chartLead}For studies and competitive exams, Jupiter and Mercury favour consistent daily blocks over late-night cramming. Try 45-minute focused study sprints with 10-minute screen-free breaks, revise key notes every evening, and protect steady sleep hours.`;
    }

    // 7. General Money / Savings (strictly non-SEBI, no market/stock/gold timing tips)
    if (/\b(money|income|saving|savings|debt|loan|budget|paisa|expense|financial)\b/i.test(q)) {
      return `${chartLead}For everyday financial peace, focus on simple discipline: track fixed monthly expenses, keep an emergency buffer, and avoid impulsive commitments. For specific investments, stocks, or tax decisions, always consult a SEBI-registered advisor or qualified CA.`;
    }

    // 8. Family / Home
    if (/\b(family|parents|mother|father|parivar|sibling|child)\b/i.test(q)) {
      return isHinglish || isHindi
        ? `${chartLead}Parivaar mein harmony ke liye chhoti cheezein sabse zyada asar karti hain — shaant baatcheet, saath bhojan aur ek dusre ko bina jaldi judge kiye sunna. Aap Hub → Lal Kitab / Upay mein simple zero-cost habits bhi dekh sakte hain.`
        : `${chartLead}For family harmony, small gestures matter most — unhurried shared meals, patient listening, and keeping your living space clean and well-lit.`;
    }

    // 9. Panchang / Muhurat / Festival / 2027
    if (/\b(panchang|tithi|nakshatra|rahu kaal|muhurat|festival|ekadashi|diwali|holi|2027)\b/i.test(q)) {
      return `${chartLead}Today's Tithi, Nakshatra, and weekly Rahu Kaal guide are available anytime inside Hub → Panchang, and all 12 months of 2027 festivals and Ekadashi fasts are listed in Hub → 2027 Calendar. Treat favourable windows as reminders for calm, focused effort rather than rigid fear.`;
    }

    // 10. Persona-grounded default (NEVER generic canned boilerplate!)
    if (isHinglish || isHindi) {
      return `${chartLead}aapke sawaal "${userMessage.trim()}" par ${personaName} (${context?.personaSpecialty || agent.specialty}) ke drishtikon se: is samay apni energy ko ek clear 30-day goal par focus karein, chhote practical kadam uthayein, aur apne chart ke ${chart?.ascendantSign ?? 'Lagna'} Lagna aur ${chart?.moonSign ?? 'Moon'} Rashi rhythm ka dhyan rakhein. Aap aur detail ke liye Vastu, career, shaadi, ya aaj ke Panchang par pooch sakte hain.`;
    }
    return `${chartLead}reflecting on "${userMessage.trim()}" through ${personaName}'s lens (${context?.personaSpecialty || agent.specialty}): prioritize one clear 30-day intention, take a calm practical step this week, and align your pacing with your ${chart ? `${chart.ascendantSign} Ascendant and ${chart.moonSign} Moon` : 'current daily rhythm'}. You can also ask specifically about your day, career, marriage, studies, or home harmony.`;
  }
}
