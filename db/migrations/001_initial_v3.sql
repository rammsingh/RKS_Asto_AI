-- ==============================================================================
-- RKS Astro & Clarity Platform (v3.0 — 5-Stage Value Ladder, Zero Ads)
-- Migration: 001_initial_v3.sql
-- Target: PostgreSQL 16+
-- DPDP Act 2023 / Rules 2025 (G.S.R. 843(E) / 846(E)) compliant retention notes inline.
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. TIER_ENTITLEMENTS (Dynamic stage quotas — zero app release needed)
CREATE TABLE IF NOT EXISTS tier_entitlements (
    tier_code             TEXT PRIMARY KEY CHECK (tier_code IN ('free','starter','pro','private_circle')),
    display_name          TEXT NOT NULL,
    monthly_price_inr     NUMERIC(12,2) NOT NULL DEFAULT 0,
    annual_price_inr      NUMERIC(12,2) NOT NULL DEFAULT 0,
    monthly_price_usd     NUMERIC(10,2) NOT NULL DEFAULT 0,
    annual_price_usd      NUMERIC(10,2) NOT NULL DEFAULT 0,
    monthly_chat_limit    INTEGER NOT NULL CHECK (monthly_chat_limit >= 0),
    is_lifetime_chat_cap  BOOLEAN NOT NULL DEFAULT FALSE,
    monthly_ai_voice_sec  INTEGER NOT NULL CHECK (monthly_ai_voice_sec >= 0),
    max_vault_profiles    INTEGER NOT NULL CHECK (max_vault_profiles >= 1),
    has_dedicated_rm      BOOLEAN NOT NULL DEFAULT FALSE,
    voice_provider_rule   TEXT NOT NULL DEFAULT 'none'
                          CHECK (voice_provider_rule IN ('none','sarvam_in_eleven_gl','hybrid_65_35','sarvam_only')),
    is_active             BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. USERS
CREATE TABLE IF NOT EXISTS users (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    google_uid              TEXT UNIQUE,
    apple_sub               TEXT UNIQUE,
    email                   TEXT NOT NULL UNIQUE,
    full_name               TEXT,
    role                    TEXT NOT NULL DEFAULT 'user'
                            CHECK (role IN ('user','scholar','rm_lead','scholar_ops','finance','legal_dpo','super_admin')),
    tier_code               TEXT NOT NULL DEFAULT 'free' REFERENCES tier_entitlements(tier_code),
    tier_expires_at         TIMESTAMPTZ,
    country_code            CHAR(2) NOT NULL DEFAULT 'IN',
    currency                CHAR(3) NOT NULL DEFAULT 'INR',
    preferred_language      TEXT NOT NULL DEFAULT 'en-US',
    lifetime_chat_used      INTEGER NOT NULL DEFAULT 0 CHECK (lifetime_chat_used >= 0),
    monthly_chat_used       INTEGER NOT NULL DEFAULT 0 CHECK (monthly_chat_used >= 0),
    monthly_voice_sec_used  INTEGER NOT NULL DEFAULT 0 CHECK (monthly_voice_sec_used >= 0),
    quota_period_start      DATE NOT NULL DEFAULT date_trunc('month', CURRENT_DATE)::date,
    age_18_confirmed_at     TIMESTAMPTZ,
    consent_accepted_at     TIMESTAMPTZ,
    marketing_opt_in        BOOLEAN NOT NULL DEFAULT FALSE,
    is_banned               BOOLEAN NOT NULL DEFAULT FALSE,
    cooldown_until          TIMESTAMPTZ,
    deletion_requested_at   TIMESTAMPTZ,
    last_active_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. USER_DEVICES (Anti-farming binding for Stage 0 5-Q lifetime cap)
CREATE TABLE IF NOT EXISTS user_devices (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id_hash        TEXT NOT NULL,
    user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    platform              TEXT NOT NULL CHECK (platform IN ('web','android','ios')),
    free_quota_claimed    BOOLEAN NOT NULL DEFAULT FALSE,
    is_blocked            BOOLEAN NOT NULL DEFAULT FALSE,
    last_ip               INET,
    last_seen_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (device_id_hash, user_id)
);
CREATE INDEX IF NOT EXISTS idx_user_devices_hash ON user_devices(device_id_hash);

-- 4. KUNDLI_PROFILES (Family Vault — DPDP Sec 6 & Sec 9 compliant, private only)
CREATE TABLE IF NOT EXISTS kundli_profiles (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                 UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    profile_name            TEXT NOT NULL DEFAULT 'Self',
    relation_tag            TEXT NOT NULL DEFAULT 'self'
                            CHECK (relation_tag IN ('self','spouse','parent','child','heir','business_partner','sibling','friend','other')),
    dob                     DATE NOT NULL,
    tob                     TIME,
    is_time_unknown         BOOLEAN NOT NULL DEFAULT FALSE,
    birth_place             TEXT NOT NULL,
    latitude                DOUBLE PRECISION NOT NULL,
    longitude               DOUBLE PRECISION NOT NULL,
    iana_timezone           TEXT NOT NULL,
    ayanamsha               TEXT NOT NULL DEFAULT 'lahiri',
    chart_jsonb             JSONB NOT NULL,
    is_minor                BOOLEAN NOT NULL DEFAULT FALSE,
    third_party_consent_at  TIMESTAMPTZ,
    guardian_confirmed_at   TIMESTAMPTZ,
    is_primary              BOOLEAN NOT NULL DEFAULT FALSE,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_kundli_user ON kundli_profiles(user_id);

-- 5. ASTRO_AGENTS (Grounded AI Astro & Executive Calm & Clarity personas)
CREATE TABLE IF NOT EXISTS astro_agents (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug                  TEXT NOT NULL UNIQUE,
    display_name          TEXT NOT NULL,
    specialty             TEXT NOT NULL,
    agent_mode            TEXT NOT NULL DEFAULT 'astro' CHECK (agent_mode IN ('astro','clarity','hybrid')),
    requires_kundli       BOOLEAN NOT NULL DEFAULT TRUE,
    system_prompt         TEXT NOT NULL,
    voice_provider_pref   TEXT NOT NULL DEFAULT 'sarvam' CHECK (voice_provider_pref IN ('sarvam','elevenlabs')),
    elevenlabs_agent_id   TEXT,
    sarvam_voice_id       TEXT,
    supported_languages   TEXT[] NOT NULL DEFAULT ARRAY['en-US','en-GB','hi-IN','gu','mr-IN','ta-IN','te-IN'],
    is_active             BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order            INTEGER NOT NULL DEFAULT 0,
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. CHAT_MESSAGES (Direct Gemini 3.5 Flash-Lite — NEVER ElevenAgents text)
CREATE TABLE IF NOT EXISTS chat_messages (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    agent_id        UUID NOT NULL REFERENCES astro_agents(id),
    kundli_id       UUID REFERENCES kundli_profiles(id) ON DELETE SET NULL,
    sender          TEXT NOT NULL CHECK (sender IN ('user','assistant','system')),
    message_text    TEXT NOT NULL,
    language        TEXT NOT NULL DEFAULT 'en-US',
    input_tokens    INTEGER NOT NULL DEFAULT 0,
    cached_tokens   INTEGER NOT NULL DEFAULT 0,
    output_tokens   INTEGER NOT NULL DEFAULT 0,
    est_cost_inr    NUMERIC(10,4) NOT NULL DEFAULT 0,
    flagged         BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_chat_user_agent_time ON chat_messages(user_id, agent_id, created_at DESC);

-- 7. AI_SAFETY_REPORTS (Store AI-Generated Content Policy compliance)
CREATE TABLE IF NOT EXISTS ai_safety_reports (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message_id  UUID REFERENCES chat_messages(id) ON DELETE SET NULL,
    reason_code TEXT NOT NULL CHECK (reason_code IN ('inaccurate_chart','harmful','fear_mongering','sebi_violation','offensive','other')),
    notes       TEXT,
    status      TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','reviewed','dismissed')),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. MODERATION_EVENTS (SEBI blocks, Crisis bypasses, 24h cooldowns — 1-yr audit)
CREATE TABLE IF NOT EXISTS moderation_events (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    agent_id      UUID REFERENCES astro_agents(id),
    channel       TEXT NOT NULL CHECK (channel IN ('text','voice','session_1to1')),
    category      TEXT NOT NULL CHECK (category IN ('sebi_market_tip','crisis_self_harm','romantic_nsfw','abuse','jailbreak','poaching')),
    action_taken  TEXT NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_mod_events_created ON moderation_events(created_at DESC);

-- 9. VOICE_SESSIONS (Hybrid Sarvam / ElevenAgents metering — paid tiers only)
CREATE TABLE IF NOT EXISTS voice_sessions (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id              UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    agent_id             UUID NOT NULL REFERENCES astro_agents(id),
    provider             TEXT NOT NULL CHECK (provider IN ('sarvam','elevenlabs')),
    provider_call_id     TEXT UNIQUE,
    max_allowed_sec      INTEGER NOT NULL CHECK (max_allowed_sec > 0),
    connected_sec        INTEGER NOT NULL DEFAULT 0 CHECK (connected_sec >= 0),
    est_vendor_cost_inr  NUMERIC(10,2) NOT NULL DEFAULT 0,
    status               TEXT NOT NULL DEFAULT 'active'
                         CHECK (status IN ('active','completed','failed','terminated_limit')),
    started_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ended_at             TIMESTAMPTZ
);

-- 10. ASTRO_DISCIPLINES, SCHOLARS, SCHOLAR_DISCIPLINES
CREATE TABLE IF NOT EXISTS astro_disciplines (
    id         SMALLSERIAL PRIMARY KEY,
    slug       TEXT NOT NULL UNIQUE,
    label      TEXT NOT NULL,
    is_active  BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS scholars (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE RESTRICT,
    display_name        TEXT NOT NULL,
    bio                 TEXT,
    languages           TEXT[] NOT NULL,
    experience_years    SMALLINT NOT NULL DEFAULT 0,
    session_fee_inr     NUMERIC(10,2) NOT NULL DEFAULT 5000.00 CHECK (session_fee_inr BETWEEN 1000 AND 100000),
    session_fee_usd     NUMERIC(10,2) NOT NULL DEFAULT 120.00 CHECK (session_fee_usd BETWEEN 20 AND 2000),
    platform_share_pct  NUMERIC(5,2) NOT NULL DEFAULT 50.00,
    pan_encrypted       BYTEA,          -- AES-256-GCM encrypted in app layer
    kyc_masked_id       TEXT,
    nda_dpa_signed_at   TIMESTAMPTZ,
    approval_status     TEXT NOT NULL DEFAULT 'submitted'
                        CHECK (approval_status IN ('draft','submitted','under_review','approved','rejected','suspended')),
    avg_rating          NUMERIC(3,2) NOT NULL DEFAULT 0,
    total_sessions      INTEGER NOT NULL DEFAULT 0,
    approved_at         TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS scholar_disciplines (
    scholar_id     UUID NOT NULL REFERENCES scholars(id) ON DELETE CASCADE,
    discipline_id  SMALLINT NOT NULL REFERENCES astro_disciplines(id),
    PRIMARY KEY (scholar_id, discipline_id)
);

-- 11. BILLING_ORDERS (Subscriptions, S3 1:1 sessions, S4 retainers — Rule 8(3) / GST hold)
CREATE TABLE IF NOT EXISTS billing_orders (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id           UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    invoice_number    TEXT UNIQUE,
    item_type         TEXT NOT NULL CHECK (item_type IN ('starter_monthly','pro_monthly','pro_annual','session_1to1','private_circle_annual','blueprint_pdf')),
    platform          TEXT NOT NULL CHECK (platform IN ('web_razorpay','web_wire','ios_iap','android_iap')),
    base_amount       NUMERIC(12,2) NOT NULL CHECK (base_amount >= 0),
    gst_amount        NUMERIC(12,2) NOT NULL DEFAULT 0,
    total_amount      NUMERIC(12,2) NOT NULL,
    currency          CHAR(3) NOT NULL DEFAULT 'INR',
    inr_fx_rate       NUMERIC(10,4) NOT NULL DEFAULT 1.0000,
    is_export_lut     BOOLEAN NOT NULL DEFAULT FALSE,
    buyer_state_code  TEXT,
    gateway_ref       TEXT NOT NULL UNIQUE,
    status            TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','captured','failed','refunded')),
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. SCHOLAR_SESSIONS (1:1 non-recorded live video — Apple 3.1.3(d))
CREATE TABLE IF NOT EXISTS scholar_sessions (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id              UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    scholar_id           UUID NOT NULL REFERENCES scholars(id) ON DELETE RESTRICT,
    order_id             UUID REFERENCES billing_orders(id) ON DELETE RESTRICT,
    scheduled_at         TIMESTAMPTZ NOT NULL,
    duration_min         INTEGER NOT NULL DEFAULT 45,
    gross_inr            NUMERIC(12,2) NOT NULL,
    scholar_earning_inr  NUMERIC(12,2) NOT NULL,
    platform_share_inr   NUMERIC(12,2) NOT NULL,
    hold_until           TIMESTAMPTZ NOT NULL,
    user_rating          SMALLINT CHECK (user_rating BETWEEN 1 AND 5),
    flagged_poaching     BOOLEAN NOT NULL DEFAULT FALSE,
    is_recorded          BOOLEAN NOT NULL DEFAULT FALSE CHECK (is_recorded = FALSE),
    status               TEXT NOT NULL DEFAULT 'scheduled'
                         CHECK (status IN ('scheduled','live','completed','cancelled','disputed')),
    created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. SCHOLAR_PAYOUTS (7-day hold + CA-configurable Sec 393 TDS)
CREATE TABLE IF NOT EXISTS scholar_payouts (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scholar_id        UUID NOT NULL REFERENCES scholars(id) ON DELETE RESTRICT,
    gross_inr         NUMERIC(12,2) NOT NULL CHECK (gross_inr >= 1000),
    tds_section       TEXT NOT NULL DEFAULT '393(1)[6(iii)]',
    tds_deducted_inr  NUMERIC(12,2) NOT NULL DEFAULT 0,
    net_paid_inr      NUMERIC(12,2) NOT NULL,
    utr_number        TEXT,
    status            TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','approved','paid','rejected')),
    requested_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    paid_at           TIMESTAMPTZ
);

-- 14. FUNNEL_EVENTS (S0 -> S4 conversion & attribution)
CREATE TABLE IF NOT EXISTS funnel_events (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    from_stage      TEXT NOT NULL,
    to_stage        TEXT NOT NULL,
    trigger_reason  TEXT NOT NULL,
    platform        TEXT NOT NULL CHECK (platform IN ('web','android','ios')),
    revenue_inr     NUMERIC(12,2) NOT NULL DEFAULT 0,
    utm_source      TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_funnel_user_stage ON funnel_events(user_id, to_stage, created_at DESC);

-- 15. BUDGET_GUARDRAILS & BUDGET_ALERT_LOGS
CREATE TABLE IF NOT EXISTS budget_guardrails (
    category_key        TEXT PRIMARY KEY,
    display_name        TEXT NOT NULL,
    monthly_cap_inr     NUMERIC(12,2) NOT NULL CHECK (monthly_cap_inr > 0),
    warn_pct            NUMERIC(5,2) NOT NULL DEFAULT 70.00,
    critical_pct        NUMERIC(5,2) NOT NULL DEFAULT 85.00,
    current_spend_inr   NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    auto_action_mode    TEXT NOT NULL DEFAULT 'none'
                        CHECK (auto_action_mode IN ('none','route_sarvam_only','compact_context','manual_review')),
    last_alert_level    TEXT NOT NULL DEFAULT 'ok'
                        CHECK (last_alert_level IN ('ok','warn_70','crit_85','cap_100')),
    last_alert_at       TIMESTAMPTZ,
    billing_month       DATE NOT NULL DEFAULT date_trunc('month', CURRENT_DATE)::date,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS budget_alert_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_key    TEXT NOT NULL REFERENCES budget_guardrails(category_key),
    alert_level     TEXT NOT NULL CHECK (alert_level IN ('warn_70','crit_85','cap_100')),
    spend_inr       NUMERIC(12,2) NOT NULL,
    cap_inr         NUMERIC(12,2) NOT NULL,
    pct_used        NUMERIC(6,2) NOT NULL,
    channels_sent   TEXT[] NOT NULL,
    action_applied  TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. DPDP COMPLIANCE LOGS & RIGHTS REQUESTS
CREATE TABLE IF NOT EXISTS dpdp_consent_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    purpose_code    TEXT NOT NULL,
    policy_version  TEXT NOT NULL,
    action          TEXT NOT NULL CHECK (action IN ('granted','withdrawn')),
    language        TEXT NOT NULL DEFAULT 'en-US',
    ip_inet         INET,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS dpdp_rights_requests (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id          UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    request_type     TEXT NOT NULL CHECK (request_type IN ('access','correction','erasure','nomination','grievance')),
    details          TEXT,
    sla_due_at       TIMESTAMPTZ NOT NULL,
    retention_notes  TEXT,
    status           TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_progress','resolved','partial_retained')),
    resolved_by      UUID REFERENCES users(id),
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at      TIMESTAMPTZ
);

-- 17. APP_CONFIG & ADMIN_AUDIT_LOGS
CREATE TABLE IF NOT EXISTS app_config (
    key          TEXT PRIMARY KEY,
    value_jsonb  JSONB NOT NULL,
    updated_by   UUID REFERENCES users(id),
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_audit_logs (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id     UUID NOT NULL REFERENCES users(id),
    action       TEXT NOT NULL,
    target_type  TEXT NOT NULL,
    target_id    TEXT,
    diff_jsonb   JSONB,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
