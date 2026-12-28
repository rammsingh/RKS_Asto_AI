# 02 — Functional Requirements Document (FRD v3.0)

## 1. Auth, Onboarding & Anti-Abuse (`FR-AUTH`)
- **FR-AUTH-01:** Mandatory Google OAuth 2.0 and **Sign in with Apple** (iOS Guideline `4.8`) with mock/sandbox/live adapter switching.
- **FR-AUTH-02:** Bind `device_id_hash` on login to prevent multi-account farming of Stage 0's `5` lifetime free AI questions.
- **FR-AUTH-03:** Enforce **18+ age gate** and itemized DPDP consent toggles (marketing **unchecked by default**) before accessing Kundli or chat.
- **FR-AUTH-04:** Provide in-app deletion (`DELETE /api/users/me`) and public `/delete-account` web flow (Apple `5.1.1(v)` + Play deletion policy).

## 2. Deterministic Astrology Engine (`FR-AST`)
- **FR-AST-01:** Use MIT `astronomy-engine` with Lahiri ayanamsha, Ascendant, True Rahu/Ketu nodes, Whole-Sign houses, Navamsa (D9), Nakshatra/Pada, and Vimshottari Dasha.
- **FR-AST-02:** Resolve birth place coordinates and historical IANA timezone IDs (handling US/UK DST and pre-1947 IST).
- **FR-AST-03:** Persist computed `chart_jsonb` in `kundli_profiles` (private to owner account).

## 3. Tier Entitlements & Ascension Funnel (`FR-FUN`)
- **FR-FUN-01:** Enforce `monthly_chat_limit`, `monthly_ai_voice_sec`, `max_vault_profiles`, and `has_dedicated_rm` dynamically from `tier_entitlements`.
- **FR-FUN-02:** Record contextual `funnel_events` (`chat_quota_hit`, `voice_preview_end`, `vault_limit`, `high_intent_milestone`, `post_session_invite`).
- **FR-FUN-03:** Gate Stage 4 (`private_circle`) behind `app_config.enable_stage4_retainer` (default `false` at Day 1).
- **FR-FUN-04:** Gate optional Blueprint PDF (`₹499`/`$9.99`) behind `app_config.enable_blueprint_pdf` (default `false`).

## 4. AI Astro Concierge, Clarity Mode & Safety (`FR-AI`)
- **FR-AI-01:** Stream text chat via SSE directly from **`gemini-3.5-flash-lite`** with shared system-prompt caching and output token cap (`~120–150` avg tokens).
- **FR-AI-02:** **SEBI Blocker:** Pre/post-filter blocks stock, IPO, F&O, crypto, and gold buy/sell/market-timing requests with a calm neutral refusal.
- **FR-AI-03:** **Crisis Override:** Pre-LLM Hindi/Hinglish/English detector halts AI & upsells immediately, logs `moderation_events`, and renders Helpline Card (`Tele-MANAS 14416 / 1-800-891-4416`, `ERSS 112`, `KIRAN 1800-599-0019`, `iCall 9152987821`, US `988`).
- **FR-AI-04:** **Executive Calm & Clarity Mode:** 3-step *Gentle Empathy → Calm Reframe → 1 Small Action*; non-romantic, non-clinical, no exit guilt-trip.
- **FR-AI-05:** Display AI disclosure banner at session start and every **3 hours** (NY AI Companion Law).
- **FR-AI-06:** Every AI message provides an in-app **Report/Flag** button writing to `ai_safety_reports`.

## 5. Hybrid AI Voice Router (`FR-VOI`)
- **FR-VOI-01:** Route Indian languages to **Sarvam Voice Agents** (`₹3.15/min` Growth, `₹3.50/min` PAYG) and US/UK English to **ElevenAgents** (`$0.08/min` + LLM pass-through; burst pricing **OFF**).
- **FR-VOI-02:** Enforce Redis concurrency semaphore; never allow Stage 0 users to initiate AI voice calls.
- **FR-VOI-03:** When `budget_guardrails.ai_voice` hits `100%`, auto-switch to `route_sarvam_only` gracefully.

## 6. Family Vault (`FR-VLT`)
- **FR-VLT-01:** Support multiple private profiles (`self`, `spouse`, `parent`, `child`, `heir`, `business_partner`, `other`) capped by `max_vault_profiles`.
- **FR-VLT-02:** Require **DPDP Sec 6 third-party consent checkbox** for non-self profiles and **Sec 9 guardian confirmation** for `<18` profiles.
- **FR-VLT-03:** Provide non-romantic compatibility insight between any two saved profiles.

## 7. Master Scholars & 1:1 Live Sessions (`FR-SCH`)
- **FR-SCH-01:** Admin-curated onboarding across disciplines (`Vedic`, `KP`, `Lal Kitab`, `Vastu`, `Tarot`, `Numerology`, `Prashna`, `Western`).
- **FR-SCH-02:** AES-256-GCM encrypted KYC (`PAN` / masked ID) and signed NDA/DPDP DPA timestamp.
- **FR-SCH-03:** Masked non-recorded WebRTC booking (`₹5,000` IN / `$120` US-UK via external billing per Apple `3.1.3(d)`), anti-poaching regex filter, `50/50` split, 7-day dispute hold, TDS-ready payout queue (`Sec 393`).

## 8. Billing, DPDP & Admin Budget Watchdog (`FR-ADM`)
- **FR-ADM-01:** Razorpay + Store IAP receipt verifier adapters with HMAC-verified idempotent webhooks and sequential FY invoices (`RKS/26-27/xxxxx`, LUT zero-rated export flag).
- **FR-ADM-02:** DPDP Rights Request portal (`access`, `correction`, `erasure`, `nomination`, `grievance`; SLA `<= 90` days, target `7–15` days).
- **FR-ADM-03:** `BudgetGuardService` tracks 6 monthly caps with `70%` Warning (Email), `85%` Critical (Email + WA Utility + Telegram), `100%` Auto-Action via signed `n8n` webhook, 6-hour repeat cooldown, and daily 9:00 AM IST margin digest.
- **FR-ADM-04:** RBAC (`super_admin`, `finance`, `scholar_ops`, `rm_lead`, `legal_dpo`, `user`, `scholar`) + immutable `admin_audit_logs`.
