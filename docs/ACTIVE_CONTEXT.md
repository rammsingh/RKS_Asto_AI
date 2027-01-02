# Active Context — RKS Astro & Clarity Platform (v3.1)

**Last Updated:** 2027-01-02 (Live on AWS Lightsail `http://13.206.35.88/` + Jaimini Suite + Transit×Dasha Heatmap + DPDP Vision Intake)  
**Current Phase:** Production Beta Live (`http://13.206.35.88/`, `$12/mo` Mumbai `ap-south-1a`)  
**Product Model:** v3.1 — **Ad-Supported Free Charts + Fair-Use AI Text Chat · Paid 1-to-1 Voice AI Calling & Human Experts**  
**Super Admin Identity:** `ramakant1352@gmail.com` · `9654946353`  
**Brand Theme:** Auspicious Hindu **Light Yellow (`#FFFDF2` / `#FFF3C4`) & Kumkum Red (`#C62828` / `#9E1F1F`)** with 12-ray Radiant Vedic Sun (Surya) logo (`apps/web-mobile/public/rks-astro-logo.svg`, clickable → Home)

## Completed & Verified (2026-12-29)
- **Full Monorepo (`@rks/shared`, `@rks/astrology`, `@rks/api`, `@rks/web-mobile`):**
  - **Vedic Hub (`VedicHub.tsx`):** Free Kundli (live `/api/kundli` + Google Maps Places autocomplete), Kundli Matching, Aaj Ka Panchang + Weekly Rahu Kaal (`Today` highlight), 2027 Indian Calendar & Festivals Directory, Graha Gochar (2027), 12 Rashi Profiles, Lal Kitab & Simple Upay, Free Calculators (Life Path Numerology).
  - **Home Experience (`App.tsx`):** Light Yellow & Red hero + instant Free Kundli mini-form, 6-card Quick Tools Grid, Today's Panchang, Daily/Weekly/Monthly/**2027 Yearly** Rashifal with life areas & lucky picks, Top Verified Experts preview, Premium Services 6-circle row, floating Support Help button, and Trust Strip.
  - **AI Astrologers Showcase (`Ask AI`):** 4 specialized personas (Guru Aarav AI, Coach Dev AI, Saathi AI, Meera AI), auto-shared Default Birth Profile bubble, warm greeting, starter prompt chips, **Free AI Text Chat** bottom bar, and `Upgrade for 1-to-1 AI Voice` modal.
  - **Certified Human Experts (`Experts`):** Varta-inspired 3-mode switcher (`Call with Human Experts` / `Chat with Human Experts` / `AI Astrologers`), Search/Specialty/Language/Sort filters, `Online`/`Busy`/`By Schedule` badges, Verified check, `Bookmark` favorites + empty state.
  - **Auth & Default Profile:** Google Sign-In everywhere; **Sign in with Apple on iPhone/iOS only**; **Share Birth Details** registration form (Name, Gender, Place of Birth w/ Google Maps autocomplete, DOB, TOB, Marital Status, Occupation) auto-creating the user's default `self` profile in Family Circle; Super Admin multi-mode control (`member`, `scholar`, `concierge`, `ops`, `admin`), view approval requests, Allow/Block users.
  - **Ad-Supported Chart Revenue Model (`v3.1`):** Reusable `AdSlot.tsx` (`mock | live` via `VITE_ADSENSE_CLIENT_ID`) placed **only near public chart/content windows** (*Home below Panchang/Rashifal, Kundli below chart, Panchang below Rahu Kaal* — never inside private AI chat threads).
  - **Location Autocomplete (`PlaceAutocomplete.tsx`):** Live Google Maps Places API when `VITE_GOOGLE_MAPS_API_KEY` is set + instant zero-key fallback (seed cities/towns including `Koath, Rohtas, Bihar` + debounced OpenStreetMap Nominatim lookup).
  - **Pricing & Localization:** Auto location-based currency (`₹` India / `$` international), `FREE FOREVER`, `MOST POPULAR`, and `PREMIUM` badges, 7 clear checkmark bullets per card, Services & Guidance Categories directory, 17-locale registry (`od-IN` Sarvam mapping, `ur-IN` RTL).

- **Actual QA Verification (2026-12-30 — Commit `9efa764` + Performance Pass):**
  - **`pnpm.cmd i18n:check`:** PASS (`17` locales registered; `od-IN` mapped, `ur-IN` RTL)
  - **`pnpm.cmd lint` & `typecheck`:** PASS (`4/4` workspace packages, `0` errors)
  - **`pnpm.cmd test`:** **41 / 41 PASS** (`7` shared + `11` astrology + `23` API: `api.test.ts` `7`, `modules_unit.test.ts` `8`, `redteam/compliance.test.ts` `5`, `evals/v3_ops_and_evals.test.ts` `3`)
  - **`pnpm.cmd eval:ai`:** **8 / 8 PASS** · **`pnpm.cmd preflight:prod`:** **6 / 6 PASS**
  - **`node infra/load/smoke.mjs`:** `p50=0.14ms | p95=0.52ms | p99=0.95ms` (200 runs)
  - **Prohibited imports sweep (`swisseph`):** **0 matches**
- **2026-12-30 UAT & Reconciliation Upgrades (`9efa764`):**
  - **Multi-Turn SSE Chat (`POST /api/chat/stream`):** Sends `activeProfileId`, `birthProfile` (`DOB`, `TOB`, `lat`/`lon`/`tz`), `personaId`/`personaSpecialty`, `languageMode`, and last 10 `conversationHistory` turns; computes deterministic `chart_jsonb` + Chandra Gochar; preserves `SHARED_GEMINI_SYSTEM_PREFIX` caching; zero canned fallback; `Chart Engine Mode` badge.
  - **1-to-1 Voice AI Call UAT Widget:** Live `Call AI (Voice)` button + language selector (`Sarvam` IN / `ElevenAgents` Burst OFF) + `3s Drop (₹0)`, `30s`, and `60s` pulse billing controls.
  - **Razorpay Callback Verification:** `GET /api/payments/razorpay/callback` with HMAC-SHA256 verification, automatic tier unlock (`starter`/`pro`), and UI status banner.
  - **6 Matrix Items Closed (Code Complete):** `f5` (`storeWebhooks.ts`), `v3` (grievance officer metadata), `h4` (scholar feedback `<3.8` auto-pause), `o3` (`observability.ts` PII scrub, `sendDefaultPii: false`), `o6` (`backup_restore_drill.sh`), `l3` (`supportAdapter.ts` Zoho Desk Free adapter).
  - **SEO & GEO:** `index.html` JSON-LD, `robots.txt` (AI crawlers allowed), `sitemap.xml` (28 URLs), `llms.txt`, and dynamic `seoManager.ts`.
  - **Performance Pass:** 60s TTL cache on `getDailyPanchang` + Vite `manualChunks` (`react-vendor`, `lucide-icons`).
  - **Jaimini Suite & Transit × Dasha Heatmap (`2027-01-02`):** `packages/astrology/src/jaimini.ts` (7 Chara Karakas, Atmakaraka, Amatyakaraka, Arudha Lagna, Karakamsha) & `transitHeatmap.ts` (30/90/365d calm windows: `quiet`/`steady`/`high_focus`/`review`), API routes `/api/astrology/jaimini` & `/api/astrology/transit-heatmap`, and `JaiminiTransitCard.tsx` inside Hub → Free Kundli.
  - **DPDP Sec 6 Ephemeral Palm/Face Reflection (`2027-01-02`):** `visionService.ts` + `VisionReadingPanel.tsx` + Home Top Marketing Banner (`1 Free Past Question → ₹151 / $5` Razorpay `vision_deep_dive_pack`), strictly ephemeral (wiped in `finally{}`), `<18` block, Aadhaar/bank doc rejection, Crisis/SEBI bypass preserved.
- **AstroSage-Parity Deterministic Utilities Added (`packages/astrology/src/utilities.ts` + `AdvancedChartLab.tsx`):**
  - Interactive North/South chart toggle, Ayanamsha selector (`Lahiri`, `Raman`, `KP`), click-any-house Lagna rotation, Degree & Nakshatra/Pada overlay.
  - All 16 Shodashvarga divisional charts (`D1`–`D60`), Bhava Chalit, Sarva Ashtakvarga (`337` canonical pts), calm Sade Sati & Mangal factual timeline.
  - KP Lite (cusps, sub-lords, `1–249` Horary → *Acharya Vivek AI*), Lal Kitab house chart (→ *Pandit Raghav AI*), Lo Shu 3×3 Grid (→ *Nandini AI*).
  - Tajik Varshaphal Solar Return (`2026–2030`, Muntha), 36-Guna Ashtakoota matching API (`/api/astrology/ashtakoota`), Print/PDF export (`window.print()`).
  - Private AES-256-GCM encrypted `chart_notes` (`db/migrations/002_chart_notes.sql`, `GET/POST/DELETE /api/chart-notes`).
  - 12 specialized AI Astrologers (`apps/web-mobile/src/data/aiAstrologers.ts`) + resilient Super Admin mode switcher.

## Detailed Report
- [`docs/FINAL_QA_AND_FEATURE_SUMMARY_v3_1.md`](file:///c:/Projects/Github/RKS_AI_Astro/docs/FINAL_QA_AND_FEATURE_SUMMARY_v3_1.md)

## Known Production-Cutover Items (Honest Pending)
- Live API keys (`GEMINI_API_KEY`, `SARVAM_API_KEY`, `ELEVENLABS_API_KEY`, `RAZORPAY_*`, `VITE_GOOGLE_MAPS_API_KEY`, `VITE_ADSENSE_CLIENT_ID`).
- Replacing in-memory `AppStore` with live PostgreSQL repository queries using `apps/api/src/db/pool.ts`.
- Native Capacitor Android (`minSdk 26 / compileSdk 37`) & iOS (`Xcode 27 / iOS 27 SDK`) compilation on target hosts.
- Relaxing backend Stage 0 `5`-question cap (`apps/api/src/store.ts` / `server.ts`) if desired to match the new `v3.1` fair-use multi-question copy.
- Pushing local commits to `origin/main` when founder explicitly approves.
