import type { SupportedLocale } from './brand.js';

export interface LocaleStrings {
  welcome: string;
  disclaimer: string;
  aiDisclosure: string;
  personalized: string;
  colour: string;
  wellbeing: string;
  crisisHeading: string;
  sebiRefusal: string;
  upgradeStarter: string;
  upgradePro: string;
  bookMaster: string;
}

const EN_US: LocaleStrings = {
  welcome: 'Namaste — Pick Your Language',
  disclaimer: 'For spiritual reflection and personal clarity only. Not medical, legal, or financial advice.',
  aiDisclosure: 'You are chatting with an AI Wellness & Astrology Companion — not a human, doctor, or therapist.',
  personalized: 'personalized',
  colour: 'color',
  wellbeing: 'well-being',
  crisisHeading: 'Free, confidential human support is available right now.',
  sebiRefusal: 'I cannot recommend stocks, IPOs, F&O, crypto, gold timing, or guaranteed returns. I can share calm reflection on career or personal decisions instead.',
  upgradeStarter: 'Unlock Starter Clarity — $4.99/mo',
  upgradePro: 'Upgrade to Pro Executive — $19.99/mo',
  bookMaster: 'Book 1:1 Master Consultation — $120',
};

const EN_GB: LocaleStrings = {
  ...EN_US,
  personalized: 'personalised',
  colour: 'colour',
  wellbeing: 'wellbeing',
};

const HI_IN: LocaleStrings = {
  welcome: 'नमस्ते — अपनी भाषा चुनें',
  disclaimer: 'यह केवल आध्यात्मिक चिंतन और व्यक्तिगत स्पष्टता के लिए है — मेडिकल, कानूनी या वित्तीय सलाह नहीं।',
  aiDisclosure: 'आप एक AI Companion से बात कर रहे हैं — यह इंसान, डॉक्टर या थेरेपिस्ट नहीं है।',
  personalized: 'व्यक्तिगत',
  colour: 'रंग',
  wellbeing: 'कल्याण',
  crisisHeading: 'निःशुल्क और गोपनीय इंसानी सहायता अभी उपलब्ध है।',
  sebiRefusal: 'मैं शेयर, IPO, F&O, क्रिप्टो, सोने की खरीद/बिक्री टाइमिंग या गारंटीड रिटर्न की सलाह नहीं दे सकता। मैं आपके करियर या व्यक्तिगत निर्णय पर शांत दृष्टिकोण साझा कर सकता हूँ।',
  upgradeStarter: 'Starter Clarity अनलॉक करें — ₹199/माह',
  upgradePro: 'Pro Executive में अपग्रेड करें — ₹699/माह',
  bookMaster: '1:1 Master Consultation बुक करें — ₹5,000',
};

const DICTIONARY: Partial<Record<SupportedLocale, LocaleStrings>> = {
  'en-US': EN_US,
  'en-GB': EN_GB,
  'hi-IN': HI_IN,
  hinglish: {
    ...EN_US,
    welcome: 'Namaste — Apni Language Chunein',
    aiDisclosure: 'Aap ek AI Companion se baat kar rahe hain — yeh human, doctor ya therapist nahi hai.',
    upgradeStarter: 'Starter Clarity Unlock Karein — ₹199/mo',
    upgradePro: 'Pro Executive Upgrade — ₹699/mo',
    bookMaster: '1:1 Master Session Book Karein — ₹5,000',
  },
};

export function getLocaleStrings(locale: string): LocaleStrings {
  return DICTIONARY[locale as SupportedLocale] ?? EN_US;
}
