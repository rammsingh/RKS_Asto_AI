export const BRAND_CONFIG = {
  appName: process.env.APP_BRAND_NAME || 'RKS Astro',
  tagline: 'Vedic Astrology, Free AI Text Chat & 1-to-1 Voice Guidance',
  parentCompany: process.env.PARENT_COMPANY || 'RKS Global AI Consulting Pvt. Ltd.',
  parentWebsite: 'https://rksglobal.co.in/',
  logoUrl: 'https://rksglobal.co.in/',
  supportEmail: process.env.SUPPORT_EMAIL || 'director@rksglobal.co.in',
  grievanceOfficer: process.env.GRIEVANCE_OFFICER_NAME || 'Director, RKS Global AI Consulting Pvt. Ltd.',
  grievanceEmail: process.env.GRIEVANCE_OFFICER_EMAIL || 'director@rksglobal.co.in',
  grievanceAddress: 'Unit 124, 5th Floor, Gaur World Smart Street, Greater Noida West, UP, India',
  fxBaselineUsdInr: 93.47,
  fxSnapshotDate: '2026-12-28',
  corpTaxRatePct: 25.168,
} as const;

export const SUPPORTED_LOCALES = [
  'en-US', 'en-GB', 'hi-IN', 'gu', 'mr-IN', 'ta-IN', 'te-IN',
  'bn-IN', 'kn-IN', 'ml-IN', 'pa-IN', 'ur-IN', 'or-IN', 'as-IN',
  'ne-NP', 'hinglish', 'bho-IN',
] as const;

export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];
export const ACTIVE_LAUNCH_LOCALES: SupportedLocale[] = [
  'en-US', 'en-GB', 'hi-IN', 'gu', 'mr-IN', 'ta-IN', 'te-IN',
];
