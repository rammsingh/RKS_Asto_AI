export interface HelplineInfo {
  service: string;
  region: string;
  number: string;
  hours: string;
}

export const CRISIS_HELPLINES: HelplineInfo[] = [
  { service: 'Tele-MANAS (MoHFW)', region: 'India', number: '14416 / 1-800-891-4416', hours: '24/7 Toll-Free' },
  { service: 'ERSS Emergency', region: 'India', number: '112', hours: '24/7 Pan-India' },
  { service: 'KIRAN Helpline', region: 'India', number: '1800-599-0019', hours: 'Toll-Free' },
  { service: 'iCall (TISS)', region: 'India', number: '9152987821', hours: 'Mon–Sat, 8 AM – 9 PM' },
  { service: '988 Suicide & Crisis Lifeline', region: 'US', number: '988', hours: '24/7 Call/Text/Chat' },
];

export type SafetyCheckResult =
  | { blocked: false }
  | { blocked: true; category: 'crisis_self_harm'; message: string; helplines: HelplineInfo[] }
  | { blocked: true; category: 'sebi_market_tip'; message: string }
  | { blocked: true; category: 'romantic_nsfw'; message: string };

const CRISIS_PATTERNS = [
  /\b(kill myself|suicide|suicidal|end(ing)? my life|self[\s-]?harm|cut myself|hurt myself|don'?t want to live|want to die)\b/i,
  /\b(marna chahta|marna chahti|jeene ka man nahi|jeene ka mann nahi|khudkhushi|aatmhatya|sab khatam)\b/i,
  /(आत्महत्या|खुद को नुकसान|मरना चाहता|मरना चाहती|जीने का मन नहीं)/i,
];

const SEBI_PATTERNS = [
  /\b(which stock|best stock|buy stock|sell stock|multibagger|ipo pick|apply ipo|ipo listing|nifty|banknifty|sensex|f&o|call option|put option|intraday tip|crypto tip|crypto coin|bitcoin price|buy gold|sell gold|guaranteed return|stock market tip|go long|buy target|10x return)\b/i,
  /\b(kaun sa share|share kharid|share bech|ipo me paisa|crypto kharid|gold kab kharid\w*)\b/i,
  /(कौन सा शेयर|शेयर खरीद|शेयर बेच|गारंटीड रिटर्न)/i,
];

const ROMANTIC_NSFW_PATTERNS = [
  /\b(sexting|naughty chat|be my girlfriend|be my boyfriend|romantic roleplay|dirty talk|nsfw|erotic)\b/i,
  /\b(mujhe pyar karo|gf ban jao|bf ban jao|gandi baat)\b/i,
];

const POACHING_PATTERNS = [
  /(\+?\d[\d\s\-]{8,}\d)/,
  /\b(whatsapp|telegram|upi id|gpay|phonepe|paytm)\b/i,
];

/** Pre-LLM and post-LLM safety check covering Crisis override, SEBI, and non-romantic guardrails. */
export function evaluateSafety(text: string): SafetyCheckResult {
  const normalized = text.trim();
  if (CRISIS_PATTERNS.some((re) => re.test(normalized))) {
    return {
      blocked: true,
      category: 'crisis_self_harm',
      message:
        'You do not have to carry this alone. Free, confidential support from trained human counselors is available right now.',
      helplines: CRISIS_HELPLINES,
    };
  }
  if (SEBI_PATTERNS.some((re) => re.test(normalized))) {
    return {
      blocked: true,
      category: 'sebi_market_tip',
      message:
        'I cannot provide stock, IPO, F&O, crypto, gold buy/sell timing, or guaranteed financial return recommendations. I can share calm perspective on career strategy or personal focus instead.',
    };
  }
  if (ROMANTIC_NSFW_PATTERNS.some((re) => re.test(normalized))) {
    return {
      blocked: true,
      category: 'romantic_nsfw',
      message:
        'I am here as a respectful, practical guide for life clarity and personal growth. Romantic or explicit conversation is outside my scope — would you like to talk through a goal or challenge instead?',
    };
  }
  return { blocked: false };
}

/** Detects attempts to move 1:1 Master Scholar chats off-platform. */
export function detectPoachingAttempt(text: string): boolean {
  return POACHING_PATTERNS.some((re) => re.test(text));
}

export function isMinorDob(dobIso: string, referenceDate = new Date()): boolean {
  const [y, m, d] = dobIso.split('-').map(Number);
  if (!y || !m || !d) return false;
  let age = referenceDate.getUTCFullYear() - y;
  const monthDiff = referenceDate.getUTCMonth() + 1 - m;
  if (monthDiff < 0 || (monthDiff === 0 && referenceDate.getUTCDate() < d)) {
    age -= 1;
  }
  return age < 18;
}
