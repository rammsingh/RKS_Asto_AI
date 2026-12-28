---
trigger: model_decision
description: "SEBI zero-market-tips, DPDP Act 2023/Rules 2025, Crisis Helpline override, and App Store/Play policy rules"
---

# Compliance & Safety Guardrails

1. **SEBI Guardrail:** Block any request or response recommending specific stocks, IPOs, F&O, options, crypto, gold buy/sell timing, or guaranteed returns. Respond with a calm, neutral refusal stating guidance is strictly spiritual/personal reflection.
2. **Crisis Safety Override:** Run pre-LLM keyword/regex detection in Hindi, Hinglish, and English. On any self-harm, suicide, abuse, or emergency signal: bypass LLM, log `moderation_events`, suppress all upsells, and show Helpline Card (`Tele-MANAS 14416 / 1-800-891-4416`, `ERSS 112`, `KIRAN 1800-599-0019`, `iCall 9152987821`, US `988`).
3. **Non-Clinical Wellness:** Never use "psychologist", "therapist", "depression cure", or medical diagnosis claims. Use *"Positive Mindset & Everyday Clarity Companion"*.
4. **DPDP Act 2023 & Rules 2025 (`G.S.R. 843(E)` / `G.S.R. 846(E)`):**
   - 18+ age gate at onboarding; unchecked-by-default marketing consent.
   - Family Vault: Sec 6 third-party consent checkbox + Sec 9 guardian confirmation for `<18` profiles.
   - Public `/delete-account` page + in-app deletion + Rights Request portal (`<= 90` days SLA, target `7–15` days).
5. **Store Policies:**
   - Sign in with Apple alongside Google OAuth (iOS Guideline `4.8`).
   - Account deletion (Apple Guideline `5.1.1(v)` + Play policy).
   - Real-time non-recorded 1:1 Master Scholar consultations via external billing (Apple `3.1.3(d)`); digital subscriptions via IAP (`15%` tier under `$1M`) + Web multiplatform (Apple `3.1.3(b)`).
