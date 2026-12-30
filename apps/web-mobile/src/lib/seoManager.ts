/**
 * Dynamic Route-Level SEO & AI Search (GEO) Meta Manager.
 * Updates document title, meta description, and canonical URL cleanly per active view
 * without ever leaking private user data, DOB, or personal chat topics.
 */

interface SeoMeta {
  title: string;
  description: string;
  path: string;
}

const TAB_SEO: Record<string, SeoMeta> = {
  home: {
    title: 'RKS Astro — Free Kundli, Today’s Panchang, 2027 Calendar & 200 AI Astrologers',
    description:
      'Free instant Vedic Kundli, Aaj Ka Panchang & Rahu Kaal, Daily/Weekly/Monthly/2027 Yearly Rashifal, 2027 Indian Calendar, free AI text chat with 200 guides, and 1-to-1 voice consultations in 17 languages.',
    path: '/',
  },
  calendar: {
    title: 'Free Kundli, Panchang, 2027 Calendar, KP, Lal Kitab & Lo Shu Hub | RKS Astro',
    description:
      'Generate your Free Kundli (D1–D60 Shodashvarga, Ashtakvarga 337, KP 1–249, Varshaphal), 36-Guna Matching, Today’s Panchang, Rahu Kaal, 2027 Festivals, Gochar, Lal Kitab Upay & Wellness.',
    path: '/kundli-calculator',
  },
  chat: {
    title: '200 AI Astrologers & Free AI Text Chat (24×7) | RKS Astro',
    description:
      'Chat free with 200 specialized AI guides across Vedic, Love & Relationships, KP System, Lal Kitab, Numerology, Tarot, Vastu, Marriage Matching, Reiki, Feng Shui & more in 17 languages.',
    path: '/ai-astrologers',
  },
  scholars: {
    title: 'Talk to Certified Human Astrologers — 1-to-1 Voice | RKS Astro',
    description:
      'Connect with verified, background-checked human Vedic astrologers for private 1-to-1 voice consultations in Hindi, English, Tamil, Telugu, Marathi, Gujarati & more.',
    path: '/scholars',
  },
  pricing: {
    title: 'Pricing — Free Start, AI Voice Plans & 1-to-1 Experts | RKS Astro',
    description:
      'Free Start (₹0 / $0) with Free Kundli & AI text chat. Paid 1-to-1 AI Voice calling starts at ₹199/mo ($4.99/mo) and Premium 1-to-1 Human Expert sessions at ₹5,000 ($120).',
    path: '/pricing',
  },
  vault: {
    title: 'Family Circle — Private Birth Profiles | RKS Astro',
    description: 'Save and manage birth profiles privately for your family with encrypted storage.',
    path: '/',
  },
  account: {
    title: 'Account, Privacy & DPDP Controls | RKS Astro',
    description: 'Manage your RKS Astro account, privacy rights, support requests, and consent preferences.',
    path: '/privacy',
  },
  auth: {
    title: 'Sign In or Create Account | RKS Astro',
    description: 'Sign in quickly with Google (or Apple on iPhone) to access RKS Astro and save your default birth profile.',
    path: '/',
  },
  admin: {
    title: 'Super Admin Control Center | RKS Astro',
    description: 'Internal control center.',
    path: '/',
  },
};

export function applySeoMeta(tab: string, hubSection?: string): void {
  if (typeof document === 'undefined') return;
  let meta = TAB_SEO[tab] ?? TAB_SEO.home;

  if (tab === 'calendar' && hubSection) {
    const hubMap: Record<string, SeoMeta> = {
      kundli: {
        title: 'Free Vedic Kundli Online (D1–D60, Ashtakvarga, KP & Lo Shu) | RKS Astro',
        description: 'Instant Free Kundli calculator with North/South charts, Lahiri/Raman/KP ayanamsha, D1–D60 Shodashvarga, Ashtakvarga (337), Sade Sati timeline, and Varshaphal.',
        path: '/kundli-calculator',
      },
      matching: {
        title: 'Free Kundli Matching — 36-Guna Ashtakoota Compatibility | RKS Astro',
        description: 'Check calm, constructive Moon-sign & 36-Guna Ashtakoota compatibility between two birth profiles.',
        path: '/kundli-matching',
      },
      panchang: {
        title: 'Aaj Ka Panchang & Weekly Rahu Kaal Timings | RKS Astro',
        description: 'View today’s Tithi, Paksha, Nakshatra, Moon/Sun sign, and weekly Rahu Kaal guide.',
        path: '/panchang',
      },
      calendar: {
        title: '2027 Indian Calendar — Festivals, Ekadashi & Vrat Dates | RKS Astro',
        description: 'Complete month-by-month 2027 Indian Calendar with major festivals, Ekadashi fasts, Purnima, Amavasya, and national days.',
        path: '/calendar-2027',
      },
      festivals: {
        title: 'Major Indian Festivals 2027 — Dates & Meaning | RKS Astro',
        description: 'Browse all major Hindu & Indian festivals in 2027 with Hindi names and simple traditions.',
        path: '/festivals',
      },
      gochar: {
        title: 'Graha Gochar 2027 — Planetary Transits Guide | RKS Astro',
        description: 'Calm, practical overview of Jupiter, Saturn, Rahu–Ketu, Sun, Moon, and Mercury transits in 2027.',
        path: '/gochar',
      },
      lalkitab: {
        title: 'Lal Kitab & Simple Zero-Cost Upay | RKS Astro',
        description: 'Simple, positive Lal Kitab everyday habits centered on kindness, gratitude, and mindfulness.',
        path: '/lalkitab',
      },
      wellness: {
        title: 'Everyday Wellness & Traditional Balance Practices | RKS Astro',
        description: 'Calm non-clinical routines including breathwork, sound calm, journaling, and space balance.',
        path: '/wellness',
      },
      calculators: {
        title: 'Free Vedic & Numerology Calculators (Life Path & Lo Shu) | RKS Astro',
        description: 'Free Life Path Number, Lo Shu Grid, Kundli, Matching, and Panchang calculators.',
        path: '/calculators',
      },
    };
    meta = hubMap[hubSection] ?? meta;
  }

  document.title = meta.title;

  let descEl = document.querySelector('meta[name="description"]');
  if (descEl) descEl.setAttribute('content', meta.description);

  let canonEl = document.querySelector('link[rel="canonical"]');
  if (canonEl) canonEl.setAttribute('href', `https://rksastro.ai${meta.path}`);
}
