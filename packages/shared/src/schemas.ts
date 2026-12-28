import { z } from 'zod';

export const TierCodeSchema = z.enum(['free', 'starter', 'pro', 'private_circle']);
export type TierCode = z.infer<typeof TierCodeSchema>;

export const PlatformSchema = z.enum(['web', 'android', 'ios']);
export type Platform = z.infer<typeof PlatformSchema>;

export const RelationTagSchema = z.enum([
  'self', 'spouse', 'parent', 'child', 'heir', 'business_partner', 'sibling', 'friend', 'other',
]);

export const OAuthLoginSchema = z.object({
  provider: z.enum(['google', 'apple']),
  idToken: z.string().min(4),
  deviceIdHash: z.string().min(8).max(128),
  platform: PlatformSchema.default('web'),
  preferredLanguage: z.string().default('en-US'),
  email: z.string().email().optional(),
  fullName: z.string().max(120).optional(),
});

export const OnboardingSchema = z.object({
  age18Confirmed: z.literal(true),
  coreConsentAccepted: z.literal(true),
  marketingOptIn: z.boolean().default(false),
  preferredLanguage: z.string().default('en-US'),
});

export const VaultProfileCreateSchema = z.object({
  profileName: z.string().min(1).max(80),
  relationTag: RelationTagSchema.default('self'),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  tob: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/).optional().nullable(),
  isTimeUnknown: z.boolean().default(false),
  birthPlace: z.string().min(2).max(120),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  ianaTimezone: z.string().min(3).max(64),
  thirdPartyConsentConfirmed: z.boolean().optional(),
  guardianConfirmed: z.boolean().optional(),
});

export const ChatRequestSchema = z.object({
  agentSlug: z.string().min(2).max(64),
  kundliId: z.string().uuid().optional().nullable(),
  message: z.string().min(1).max(800),
  language: z.string().default('en-US'),
});

export const SafetyReportSchema = z.object({
  messageId: z.string().uuid().optional().nullable(),
  reasonCode: z.enum(['inaccurate_chart', 'harmful', 'fear_mongering', 'sebi_violation', 'offensive', 'other']),
  notes: z.string().max(500).optional(),
});

export const DpdpRightsRequestSchema = z.object({
  requestType: z.enum(['access', 'correction', 'erasure', 'nomination', 'grievance']),
  details: z.string().max(1000).optional(),
});

export const BudgetCategorySchema = z.enum([
  'ai_text', 'ai_voice', 'payment_fees', 'paid_ads', 'infra_sec', 'scholar_payouts',
]);
export type BudgetCategory = z.infer<typeof BudgetCategorySchema>;
