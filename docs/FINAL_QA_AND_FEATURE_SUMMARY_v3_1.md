# RKS Astro (v3.1) — Final QA Report, Feature Inventory & Advantages / Disadvantages

**Date:** 2026-12-29  
**Company:** RKS Global AI Consulting Pvt. Ltd. (`rksglobal.co.in`, `director@rksglobal.co.in`)  
**Super Admin:** `ramakant1352@gmail.com` · `9654946353`  
**Product Model:** v3.1 — **Ad-Supported Free Charts + Fair-Use AI Text Chat · Paid 1-to-1 Voice AI Calling & Human Experts**

---

## 1. Automated QA Test Results (Verified Live)

| Check | Command | Result | Details |
| --- | --- | --- | --- |
| TypeScript Strict Check | `pnpm.cmd typecheck` | **PASS** | `4/4` packages (`shared`, `astrology`, `api`, `web-mobile`) |
| Lint | `pnpm.cmd lint` | **PASS** | `4/4` packages (`tsc --noEmit`) |
| Unit + Integration + Red-Team | `pnpm.cmd test` | **PASS** | **`24 / 24`** tests (`7` shared, `3` astrology, `14` API) |
| Production Build | `pnpm.cmd build` | **PASS** | `4/4` packages; web bundle `374.92 kB` (`108.06 kB` gzip) |
| 17-Locale Registry Check | `pnpm.cmd i18n:check` | **PASS** | `17` locales, `or-IN → od-IN` mapped, `ur-IN` RTL |
| Prod Preflight Checks | `pnpm.cmd preflight:prod` | **PASS** | `5/5` dev checks passed |
| AI Safety / Red-Team Evals | `pnpm.cmd eval:ai` | **PASS** | `8/8` Red-Team + Evals passed |
| Kundli Latency Smoke | `node infra/load/smoke.mjs` | **PASS** | 200 runs: `p50=0.21ms`, `p95=0.96ms`, `p99=1.90ms` |

---

## 2. Module-by-Module Inventory (Advantages & Disadvantages)

### A. Brand, Theme & UI (`Light Yellow & Red` + Radiant Sun Logo)
- **Built:** Global auspicious `#FFFDF2` haldi cream + `#FFF3C4` soft yellow + `#C62828` kumkum red theme across every module; scalable 12-ray **Vedic Sun (Surya)** SVG logo (`rks-astro-logo.svg`) clickable back to Home.
- **Advantages:** Strong Indian cultural resonance, unmistakable Vedic astrology identity, sharp SVG logo at any resolution, consistent across all 9 tabs & modals.
- **Disadvantages:** Differs from RKS Global AI's corporate blue (`#0E64C8`) website theme; needs visual QA on real Android/iOS dark-mode system bars once Capacitor native builds run.

### B. Vedic Hub (9 Integrated Sections)
- **Built:** Free Kundli (live `/api/kundli`), Kundli Matching, Aaj Ka Panchang + Weekly Rahu Kaal (`Today` highlight), 2027 Indian Calendar, Festivals Directory, Graha Gochar (2027), 12 Rashi Profiles, Lal Kitab & Simple Upay, Free Calculators (Life Path Numerology).
- **Advantages:** Covers major AstroSage-style utilities in one fast SPA with zero page reloads; instant Kundli math via MIT `astronomy-engine` (`p95 < 1ms`, zero AGPL license risk); calm, fear-free tone.
- **Disadvantages:** 2027 calendar & Rahu Kaal timings are reference datasets (exact tithi/sunrise minutes vary slightly by city); Kundli Matching is currently a Moon-sign harmony preview rather than full 36-point Ashtakoot tables; public pages are SPA tabs rather than separate prerendered SEO HTML URLs yet.

### C. Google Maps Location Autocomplete (`PlaceAutocomplete.tsx`)
- **Built:** Wired across Home Instant Kundli, Registration Birth Details, Family Circle, and Hub Free Kundli. Supports live Google Maps Places SDK (`VITE_GOOGLE_MAPS_API_KEY`) + zero-key fallback (curated cities/towns including `Koath, Rohtas, Bihar` + debounced OpenStreetMap Nominatim lookup).
- **Advantages:** Works out of the box with no paid key; handles small Indian towns and villages accurately; passes real `lat`/`lon`/`tz` into `/api/kundli`.
- **Disadvantages:** Zero-key Nominatim fallback is rate-limited for high traffic (must enable `VITE_GOOGLE_MAPS_API_KEY` or self-host geocoding before large scale); Google Maps Places bills per session once traffic grows.

### D. AI Astrologers Showcase & Free Text Chat
- **Built:** 4 specialized AI personas (Guru Aarav, Coach Dev, Saathi, Meera), auto-shared Default Birth Profile bubble, instant greeting, starter prompt chips, Free AI Text Chat status bar, Upgrade for 1-to-1 AI Voice modal, SEBI blocker, and LLM-bypassing Crisis Helpline Card.
- **Advantages:** High conversion clarity (instant AI text chat builds daily habit and trust before asking to pay for voice); clear separation from human experts; strong legal/safety guardrails.
- **Disadvantages:** Free AI text chat still runs on mock responses until live `GEMINI_API_KEY` is configured; backend `apps/api/src/store.ts` still enforces the original `5`-question test cap unless relaxed to a fair-use daily cap; uncapped text chat increases `gemini-3.5-flash-lite` token bills at high DAU if soft rate limits aren't tuned.

### E. Certified Human Experts (`Experts` Tab)
- **Built:** Varta-inspired 3-mode switcher (`Call with Human Experts`, `Chat with Human Experts`, `AI Astrologers`), search + specialty/language/sort filters, `Online`/`Busy`/`By Schedule` badges, Verified badge, `Bookmark` favorites + empty state.
- **Advantages:** Familiar, high-trust discovery UX; clean distinction between AI (instant 24×7) and human (premium `₹5,000` / `$120` 1-to-1 voice); zero fake bonus promos.
- **Disadvantages:** Only 4 demo scholars seeded; live masked non-recorded WebRTC rooms and real-time online presence WebSockets are not wired yet.

### F. Auth, Default Profile & Super Admin Controls
- **Built:** Google Sign-In on all devices; **Sign in with Apple shown on iPhone/iOS only**; **Share Birth Details** registration form auto-creating a default `self` profile in Family Circle; Super Admin identity configured for **`ramakant1352@gmail.com`** and **`9654946353`** with 5-mode switching, view approval requests, and Allow/Block user controls.
- **Advantages:** Frictionless 1-tap onboarding; avoids retyping birth details in chat; complete owner control across all roles/views from one login.
- **Disadvantages:** Uses mock OAuth tokens in local dev; extra profile metadata (`gender`, `maritalStatus`, `occupation`, `tob`) currently persists in `localStorage` rather than PostgreSQL columns; dev-only Super Admin button must stay hidden in `NODE_ENV=production`.

### G. Ad-Supported Charts & Paid Voice Pricing (`v3.1`)
- **Built:** Reusable `AdSlot.tsx` (`mock | live` via `VITE_ADSENSE_CLIENT_ID`) placed near public chart/content windows (Home below Panchang/Rashifal, Kundli, Panchang); location-aware `₹` / `$` pricing; `FREE FOREVER`, `MOST POPULAR`, and `PREMIUM` badges with 7 bullet points per card.
- **Advantages:** Policy-safe AdSense placement (never inside private AI chat threads); strong `FREE` acquisition hook paired with high-margin paid voice & human expert tiers; zero dark-pattern bonuses.
- **Disadvantages:** India web/mobile display ad eCPMs are relatively low compared to US/UK traffic (needs high daily volume for primary revenue); no live AdMob SDK yet for native Android/iOS builds; `<18` profiles must keep personalized ad tracking disabled per DPDP Sec 9.

### H. Backend API, Security, Compliance & Ops
- **Built:** Fastify API (`apps/api`), Zod v4 (`0` prod vulnerabilities in last audit), lazy `pg` pool (`/readyz`), AES-256-GCM crypto helper, SEBI/Crisis/NSFW/Anti-poaching guardrails, `BudgetGuardService` (`70%`/`85%`/`100%`), `n8n` JSON workflows, 17-locale registry, `llms.txt`/`robots.txt`/`sitemap.xml`.
- **Advantages:** Fast startup, clean modular TypeScript, automated Red-Team safety tests, zero banned packages (`swisseph`, unapproved uploads).
- **Disadvantages:** `AppStore` is still in-memory (not yet executing SQL queries against PostgreSQL); `@fastify/otel`, `@sentry/node`, and `@sentry/capacitor` are not installed yet; Docker backup drill & native Android/iOS builds remain host-gated.

---

## 3. Recommended Pre-Launch Checklist (When Ready for Live Users)
1. **Push local commits** to `https://github.com/rammsingh/RKS_Asto_AI.git` (`main`).
2. **Add production `.env` keys:** `GEMINI_API_KEY`, `SARVAM_API_KEY`, `ELEVENLABS_API_KEY` (`ELEVENLABS_BURST_CONFIRMED_OFF=true`), `RAZORPAY_*`, `VITE_GOOGLE_MAPS_API_KEY`, `VITE_ADSENSE_CLIENT_ID`, `DATABASE_URL`.
3. **Wire live PostgreSQL persistence** replacing in-memory `AppStore` & relax Stage 0 text cap to your chosen fair-use daily limit.
4. **Compile native Capacitor apps** on Android Studio (`minSdk 26` / `compileSdk 37`) and macOS Xcode 27 (`iOS 27 SDK`).
5. **External Compliance & Store Items:** Meta WhatsApp INR billing/template, Google Play & Apple Developer enrollments, GST LUT (`Form GST RFD-11`), and CA sign-off.
