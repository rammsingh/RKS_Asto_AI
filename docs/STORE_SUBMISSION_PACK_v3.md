# Store Submission Pack — RKS Astro (v3.0)

## Listing Metadata
- **Title (≤30 chars):** `RKS Astro: AI & Clarity Guide` (29/30)
- **Short Description (Play, ≤80 chars):** `Kundli, AI Voice, 1:1 Master Scholars & Executive Clarity — Ad-Free.` (68/80)
- **iOS Keywords (≤100 chars):** `kundli,horoscope,vedic,tarot,panchang,rashifal,zodiac,jyotish,matchmaking,vastu,mantra,clarity` (94/100)
- **Category Positioning:** Lifestyle / Wellness (`Stress Management, Relaxation, Mental Acuity` — zero clinical/therapy/psychologist claims).

## Mandatory Store Guidelines Checklist
- **Apple Guideline 4.8:** Sign in with Apple alongside Google OAuth — implemented in `apps/web-mobile/src/App.tsx` & `apps/api`.
- **Apple Guideline 5.1.1(v) & Play Deletion:** In-app deletion + `/delete-account` public page.
- **Apple Guideline 3.1.3(b) / 3.1.3(d):** Subscriptions via IAP (`15%` tier under `$1M`); non-recorded live 1:1 Master Scholars via external billing.
- **Apple Guideline 1.2 & Play AI-Generated Content:** Flag/Report button on every AI message + SEBI/Crisis moderation.
- **Capacitor 9 / SDK Deadlines:** Android `minSdk 26`, `compileSdk/targetSdk 37`, R8 DEX optimization `>=25%` (Feb 15, 2027); iOS `16.0+`, SwiftUI entry, SPM-only, Xcode 27 / iOS 27 SDK (Apr 2027).

## Reviewer Notes Placeholder
- Use dedicated test account via env (`REVIEWER_TEST_EMAIL` / `REVIEWER_TEST_TOKEN`) pre-loaded with `pro` entitlements for reviewer testing.
