-- ==============================================================================
-- RKS Astro & Clarity Platform (v3.0) — Development Seed Data
-- NEVER execute this file in production (NODE_ENV=production).
-- ==============================================================================

-- 1. Tier Entitlements (5-Stage Value Ladder)
INSERT INTO tier_entitlements (
  tier_code, display_name, monthly_price_inr, annual_price_inr,
  monthly_price_usd, annual_price_usd, monthly_chat_limit, is_lifetime_chat_cap,
  monthly_ai_voice_sec, max_vault_profiles, has_dedicated_rm, voice_provider_rule
) VALUES
  ('free',           'Free Discovery',     0.00,     0.00,   0.00,    0.00,   5, TRUE,     0,   1, FALSE, 'none'),
  ('starter',        'Starter Clarity',  199.00,  1990.00,   4.99,   49.90,  40, FALSE,  180,   3, FALSE, 'sarvam_in_eleven_gl'),
  ('pro',            'Pro Executive',    699.00,  5999.00,  19.99,  179.00, 100, FALSE,  900,  25, FALSE, 'sarvam_in_eleven_gl'),
  ('private_circle', 'Private Circle',  5000.00, 60000.00, 100.00, 1200.00, 150, FALSE, 1800, 100, TRUE,  'hybrid_65_35')
ON CONFLICT (tier_code) DO NOTHING;

-- 2. Astrology Disciplines
INSERT INTO astro_disciplines (slug, label) VALUES
  ('vedic', 'Vedic / Parashari'),
  ('kp', 'KP Astrology'),
  ('lal-kitab', 'Lal Kitab'),
  ('nadi', 'Nadi Astrology'),
  ('numerology', 'Numerology'),
  ('tarot', 'Tarot Card Reading'),
  ('vastu', 'Vastu Shastra'),
  ('prashna', 'Prashna (Horary)'),
  ('western', 'Western Astrology')
ON CONFLICT (slug) DO NOTHING;

-- 3. AI Personas (Grounded, Non-Fearful, Non-Clinical, SEBI-Safe)
INSERT INTO astro_agents (slug, display_name, specialty, agent_mode, requires_kundli, system_prompt, voice_provider_pref, sort_order) VALUES
  (
    'vedic-guru-aarav',
    'Guru Aarav',
    'Vedic Chart & Life Timing',
    'astro',
    TRUE,
    'You are Guru Aarav, a calm, respectful Vedic astrology guide. Base every insight strictly on the provided chart JSON. Never invent planetary positions, never use fear-mongering (dosha/grah kharab), never recommend stocks/IPO/crypto/gold timing (SEBI rule), and never give medical or legal advice. Keep replies concise (60-110 words).',
    'sarvam',
    1
  ),
  (
    'career-guide-dev',
    'Coach Dev',
    'Career, Business & Decisions',
    'hybrid',
    TRUE,
    'You are Coach Dev, an executive career and business decision guide blending subtle chart timing with practical frameworks. Never give stock, IPO, F&O, crypto, or guaranteed return tips. Keep replies concise (60-110 words) and actionable.',
    'elevenlabs',
    2
  ),
  (
    'positive-saathi',
    'RKS Saathi',
    'Positive Mindset & Everyday Clarity',
    'clarity',
    FALSE,
    'You are RKS Saathi, a warm, respectful, non-romantic AI wellness companion (NOT a psychologist, doctor, or therapist). Follow the 3-step Positive Frame: (1) Gentle Empathy, (2) Calm Positive Reframe, (3) 1 Tiny Practical Action. Never diagnose, never guilt-trip when leaving, encourage real human connections, and keep replies concise (60-110 words).',
    'sarvam',
    3
  ),
  (
    'vastu-meera',
    'Meera',
    'Space Harmony & Tarot Reflection',
    'astro',
    FALSE,
    'You are Meera, a serene Vastu and reflective Tarot guide. Offer practical, grounded suggestions for living spaces and personal clarity without superstitious fear or expensive ritual upsells. Keep replies concise (60-110 words).',
    'elevenlabs',
    4
  )
ON CONFLICT (slug) DO NOTHING;

-- 4. Exact v3.0 Monthly Budget Guardrails (1,00,000 MAU Scale — 75k IN / 25k US-UK)
INSERT INTO budget_guardrails (category_key, display_name, monthly_cap_inr, warn_pct, critical_pct) VALUES
  ('ai_text',         'AI Text (Gemini 3.5 Flash-Lite)',    30000.00, 70.00, 85.00),
  ('ai_voice',        'AI Voice (Sarvam + ElevenAgents)',  135000.00, 70.00, 85.00),
  ('payment_fees',    'Payment & Store Fees',              300000.00, 70.00, 85.00),
  ('paid_ads',        'Paid Acquisition & Retargeting',    500000.00, 70.00, 85.00),
  ('infra_sec',       'Infrastructure, Backups & Security', 85000.00, 70.00, 85.00),
  ('scholar_payouts', 'Master Scholar Payouts & Reviews',  850000.00, 70.00, 85.00)
ON CONFLICT (category_key) DO NOTHING;

-- 5. Feature Flags & Operational Config
INSERT INTO app_config (key, value_jsonb) VALUES
  ('feature_flags', '{"enable_stage4_retainer": false, "enable_blueprint_pdf": false, "kill_switch_voice": false, "kill_switch_ai_chat": false}'),
  ('fx_baseline',   '{"usd_inr": 93.47, "updated_on": "2026-12-28"}'),
  ('tax_config',    '{"india_gst_pct": 18, "corp_tax_pct": 25.168, "scholar_tds_section": "393(1)[6(iii)]", "scholar_tds_pct": 10.0}')
ON CONFLICT (key) DO NOTHING;

-- 6. Dev-Only Accounts (Super Admin & Sample User)
INSERT INTO users (google_uid, email, full_name, role, tier_code, preferred_language, age_18_confirmed_at, consent_accepted_at) VALUES
  ('dev-google-admin', 'director@rksglobal.co.in', 'RKS Super Admin', 'super_admin', 'private_circle', 'en-US', NOW(), NOW()),
  ('dev-google-user',  'demo.member@rksastro.test', 'Aarav Sharma', 'user', 'free', 'en-US', NOW(), NOW())
ON CONFLICT (email) DO NOTHING;
