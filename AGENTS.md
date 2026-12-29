# AGENTS.md — RKS Astro & Clarity Platform (v3.0)

**Parent Company:** RKS Global AI Consulting Pvt. Ltd. (`rksglobal.co.in`, `director@rksglobal.co.in`)  
**Product Model:** v3.1 — **Ad-Supported Free Charts + Fair-Use AI Text Chat · Paid 1-to-1 Voice AI Calling & Human Experts**  
**FX Baseline:** `1 USD = ₹93.47` (Dec 28, 2026)  
**Target Floor:** `EBITDA ≥ 35%` · `PAT ≥ 20%` (after `25.168%` domestic corporate tax, Sec 200 Income-tax Act 2025)

---

## 1. Single Source of Truth (Exclusions)

This repository implements **v3.0 ONLY**. Never add any excluded v1.0/v2.0 items:

- **Ad Placements (Policy-Safe):** Google AdSense / AdSlot placements are allowed **only near public chart & content windows** (*Home, Panchang, Rashifal, Kundli, 2027 Calendar, Festivals, Calculators*). **NEVER** place AdSense inside private AI chat message threads, and disable behavioral ad tracking on `<18` profiles (DPDP Sec 9).
- **Free AI Text Chat + Paid Voice AI Calling:** Free users get fair-use AI text chat (soft rate-limited on `gemini-3.5-flash-lite`, zero free voice seconds). Paid plans (`Starter` / `Pro`) charge for **1-to-1 AI Voice calling**; `1-to-1 Human Expert` sessions are booked separately.
- **No Gamification Loops:** No Astro Games, no Dharma Streaks/Karma Points, no 2-hour mass audio/Pomodoro loops, no 3–4× daily push spam.
- **No Instagram 20% Affiliate Engine:** No self-serve creator rev-share links or auto-UPI payouts.
- **No ElevenAgents Text Messaging:** All text chat routes directly to **`gemini-3.5-flash-lite`** via Google GenAI SDK with shared prompt caching.
- **No AGPL Ephemeris:** Never install `swisseph` / Swiss Ephemeris. Use MIT-licensed **`astronomy-engine`** only.
- **No Financial Document Uploads:** Never accept, parse, or store bank statements, ITRs, Demat screenshots, raw Aadhaar, or biometrics.
- **SEBI Guardrail:** Block stock, IPO, F&O, crypto, and gold buy/sell/market-timing tips in AI and human flows.
- **Non-Clinical Boundary:** Never use "AI Psychologist", "AI Therapist", medical diagnosis, or prescription claims. Position as *"Positive Mindset & Everyday Clarity Companion"*.

---

## 2. Locked Tech Stack & Monorepo Layout

```
apps/
  api/               # Node.js 24+ (Fastify + TypeScript), zod, pg, SSE, token broker
  web-mobile/        # React + Vite + TypeScript + Tailwind + Capacitor 9 (Web + Android + iOS)
packages/
  shared/            # Brand config (brand.ts), Zod DTOs, 17-locale i18n, AES-256-GCM crypto
  astrology/         # MIT astronomy-engine Vedic engine (Lahiri, D9, Nakshatra, Dasha)
db/
  migrations/        # Versioned SQL migrations (PostgreSQL 16+)
  seeds/             # Dev-only seed scripts (gated behind NODE_ENV !== 'production')
infra/
  n8n/               # Exportable n8n Cloud workflows (budget alerts + daily margin digest)
docs/                # Complete v3.0 PRD/FRD/Arch/DB/Finance/Compliance/Runbooks
```

- **Brand Config:** Always import brand name/logo URL/domains from `packages/shared/src/brand.ts` (`APP_BRAND_NAME`). Default: `"RKS Astro"`. Logo reference: `https://rksglobal.co.in/`.
- **Adapters:** Every external provider (Gemini, Sarvam, ElevenAgents, Razorpay, Apple/Play IAP, OAuth, Apple Sign-In, n8n webhook) supports `mock | sandbox | live` via `.env`. Never hardcode real secrets.
- **Database:** Parameterized SQL via `pg` only. Monetary values as `NUMERIC(12,2)`; voice/wallet balances as integer seconds (`INTEGER`).
- **Voice Routing:** Indian languages → **Sarvam Voice Agents** (`₹3.15/min` Growth, `₹3.50/min` PAYG); US/UK English → **ElevenAgents** (`$0.08/min` + LLM pass-through; **burst pricing OFF**, Redis semaphore).

---

## 3. Hard Compliance & Safety Requirements

- **DPDP Act 2023 & Rules 2025 (`G.S.R. 843(E)` / `G.S.R. 846(E)`):** Phase 3 deadline **13 May 2027**. Itemized consent logs (`dpdp_consent_logs`), unchecked-by-default marketing toggle, 18+ age gate, Sec 6 third-party Vault consent, Sec 9 `<18` guardian confirmation, `/delete-account` public page + in-app deletion, `dpdp_rights_requests` (SLA `<= 90` days, target `7–15` days), 1-year log/order retention disclosure.
- **Crisis Bypass (Pre-LLM):** Detect self-harm/crisis keywords (Hindi/Hinglish/English) before calling the LLM; halt AI & upsells immediately; render Helpline Card (India: `Tele-MANAS 14416 / 1-800-891-4416`, `ERSS 112`, `KIRAN 1800-599-0019`, `iCall 9152987821`; US: `988`).
- **NY AI Companion Law:** Show clear AI disclosure at session start and every **3 hours** during long sessions.
- **Budget Guardrail Engine:** Monthly caps in `budget_guardrails` (`ai_text` ₹30k, `ai_voice` ₹1.35L, `payment_fees` ₹3L, `paid_ads` ₹5L, `infra_sec` ₹85k, `scholar_payouts` ₹8.5L). Escalate: `70%` Warning (Email), `85%` Critical (Email + WA Utility `₹0.115/msg` + Telegram), `100%` graceful auto-action (`compact_context` / `route_sarvam_only` / `manual_review`).

---

## 4. Scoped Rules & Skills

- `.agents/rules/backend-security.md` — API auth, RBAC, parameterized SQL, webhook HMAC.
- `.agents/rules/frontend-luxury-ui.md` — Quiet-luxury palette, Capacitor 9 safe-area, zero-ad UX.
- `.agents/rules/database-migrations.md` — PostgreSQL migration conventions & audit columns.
- `.agents/rules/compliance-guardrails.md` — SEBI, Crisis, DPDP, Store policy rules.
- `.agents/skills/generate-migration/SKILL.md` — Adding a new versioned SQL migration.
- `.agents/skills/add-ai-persona/SKILL.md` — Adding a grounded, non-clinical AI persona.
- `.agents/skills/release-checklist/SKILL.md` — Running full pre-release audit.

---

## 5. Quality Verification Gates

Before completing any phase:
1. Run `pnpm.cmd typecheck`, `pnpm.cmd lint`, `pnpm.cmd test`, and `pnpm.cmd build` (on Windows PowerShell use `pnpm.cmd`).
2. Never claim tests or native Xcode/Android builds passed unless actually executed.
3. Update `docs/ACTIVE_CONTEXT.md` at the end of every phase.
