import type { SupportedLocale } from './brand.js';

export interface LocaleMeta {
  code: SupportedLocale;
  label: string;
  dir: 'ltr' | 'rtl';
  sarvamTtsCode?: string; // Uses 'od-IN' for Odia per Sarvam API spec
  ttsProvider: 'sarvam' | 'elevenlabs_v3' | 'text_with_hi_fallback';
  needsVoiceQa?: boolean;
}

export const LOCALE_REGISTRY: Record<SupportedLocale, LocaleMeta> = {
  'en-US': { code: 'en-US', label: 'English (US)', dir: 'ltr', ttsProvider: 'elevenlabs_v3' },
  'en-GB': { code: 'en-GB', label: 'English (UK)', dir: 'ltr', ttsProvider: 'elevenlabs_v3' },
  'hi-IN': { code: 'hi-IN', label: 'हिन्दी (Hindi)', dir: 'ltr', sarvamTtsCode: 'hi-IN', ttsProvider: 'sarvam' },
  'gu': { code: 'gu', label: 'ગુજરાતી (Gujarati)', dir: 'ltr', sarvamTtsCode: 'gu-IN', ttsProvider: 'sarvam', needsVoiceQa: true },
  'mr-IN': { code: 'mr-IN', label: 'मराठी (Marathi)', dir: 'ltr', sarvamTtsCode: 'mr-IN', ttsProvider: 'sarvam' },
  'ta-IN': { code: 'ta-IN', label: 'தமிழ் (Tamil)', dir: 'ltr', sarvamTtsCode: 'ta-IN', ttsProvider: 'sarvam' },
  'te-IN': { code: 'te-IN', label: 'తెలుగు (Telugu)', dir: 'ltr', sarvamTtsCode: 'te-IN', ttsProvider: 'sarvam' },
  'bn-IN': { code: 'bn-IN', label: 'বাংলা (Bengali)', dir: 'ltr', sarvamTtsCode: 'bn-IN', ttsProvider: 'sarvam', needsVoiceQa: true },
  'kn-IN': { code: 'kn-IN', label: 'ಕನ್ನಡ (Kannada)', dir: 'ltr', sarvamTtsCode: 'kn-IN', ttsProvider: 'sarvam' },
  'ml-IN': { code: 'ml-IN', label: 'മലയാളം (Malayalam)', dir: 'ltr', sarvamTtsCode: 'ml-IN', ttsProvider: 'sarvam', needsVoiceQa: true },
  'pa-IN': { code: 'pa-IN', label: 'ਪੰਜਾਬੀ (Punjabi)', dir: 'ltr', sarvamTtsCode: 'pa-IN', ttsProvider: 'sarvam', needsVoiceQa: true },
  'ur-IN': { code: 'ur-IN', label: 'اردو (Urdu)', dir: 'rtl', ttsProvider: 'elevenlabs_v3' },
  'or-IN': { code: 'or-IN', label: 'ଓଡ଼ିଆ (Odia)', dir: 'ltr', sarvamTtsCode: 'od-IN', ttsProvider: 'sarvam' },
  'as-IN': { code: 'as-IN', label: 'অসমীয়া (Assamese)', dir: 'ltr', ttsProvider: 'elevenlabs_v3' },
  'ne-NP': { code: 'ne-NP', label: 'नेपाली (Nepali)', dir: 'ltr', ttsProvider: 'text_with_hi_fallback' },
  hinglish: { code: 'hinglish', label: 'Hinglish', dir: 'ltr', sarvamTtsCode: 'hi-IN', ttsProvider: 'sarvam' },
  'bho-IN': { code: 'bho-IN', label: 'भोजपुरी (Bhojpuri)', dir: 'ltr', ttsProvider: 'text_with_hi_fallback' },
};

/** Formats currency using Indian 2,2,3 Lakh/Crore grouping for INR locales and Western grouping for USD. */
export function formatCurrencyLocale(amount: number, currency: 'INR' | 'USD', locale: string): string {
  const intlLocale = currency === 'INR' ? 'en-IN' : locale === 'en-GB' ? 'en-GB' : 'en-US';
  return new Intl.NumberFormat(intlLocale, {
    style: 'currency',
    currency,
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}
