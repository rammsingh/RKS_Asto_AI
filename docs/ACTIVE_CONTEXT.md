# Active Context — RKS Astro & Clarity Platform (v3.1)

**Last Updated:** 2026-12-29 (Final UI, Theme, Vedic Hub, Ad-Supported Chart Model & Full QA Pass)  
**Current Phase:** Local Release Candidate Ready — All Modules Built, Verified & Documented (Local Commits Ready for Push)  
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

- **Actual QA Verification (2026-12-29, after AstroSage-Parity v3.1 Expansion):**
  - **`pnpm.cmd typecheck`:** PASS (`4/4` workspace packages)
  - **`pnpm.cmd test`:** **32 / 32 PASS** (`7` shared + `11` astrology incl. 8 new v3.1 utility tests + `14` API integration / Red-Team / evals)
  - **`pnpm.cmd build`:** PASS (`4/4` workspace packages; `web-mobile` `dist/assets/index-C631L4xK.js` `396.65 kB` / `113.24 kB` gzip)
  - **Prohibited imports sweep (`swisseph`):** **0 matches**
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
