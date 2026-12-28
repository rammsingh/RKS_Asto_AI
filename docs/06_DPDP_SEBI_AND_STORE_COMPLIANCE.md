# 06 — DPDP, SEBI & Store Policy Compliance (v3.0)

## 1. India DPDP Act 2023 & Rules 2025 (`G.S.R. 843(E)` / `G.S.R. 846(E)`)
- **Phase 3 Enforcement Date:** **13 May 2027** (IT Act 2000 Section 43A governs until then).
- **Controls Built Into v3.0:**
  - Itemized multilingual consent screen listing exact purposes (Kundli math, AI vendors Gemini/Sarvam/ElevenLabs, optional scholar sharing, billing) with **unchecked-by-default** marketing toggle.
  - Strict **18+ age gate** at onboarding.
  - Family Vault: **Sec 6** third-party consent checkbox + **Sec 9** guardian confirmation for `<18` profiles.
  - Security safeguards: TLS 1.3, AES-256-GCM field encryption for KYC/PAN/private notes, RBAC, signed DPAs, 1-year minimum log retention (Rule 8(3)) & 180-day CERT-In security logs.
  - Breach playbook: **CERT-In within 6 hours** + **DPBI without delay / detailed within 72 hours**.
  - Rights portal (`dpdp_rights_requests`): `access`, `correction`, `erasure`, `nomination`, `grievance` with SLA `<= 90` days (internal target `7–15` days) + Grievance Officer email (`director@rksglobal.co.in` placeholder until finalized).

## 2. SEBI Guardrail (Zero Market / Investment Tips)
- Automated pre-LLM and post-LLM blocker prevents specific stock, IPO, F&O, options, crypto, gold buy/sell timing, or guaranteed financial return recommendations.
- Logged in `moderation_events` with category `sebi_market_tip`.

## 3. Executive Calm & Clarity + Crisis Protocol
- Non-clinical positioning: *"Stress Management, Relaxation, Mental Acuity"* (never *"AI Psychologist / Therapist"*).
- **NY AI Companion Law:** AI disclosure shown at session start and every **3 hours**.
- **Pre-LLM Crisis Bypass:** Immediately stops AI & upsells and displays:
  - India: **Tele-MANAS `14416` / `1-800-891-4416`**, **ERSS `112`**, **KIRAN `1800-599-0019`**, **iCall `9152987821`** (Mon–Sat 8 AM–9 PM).
  - US: **`988`** (24/7 Lifeline).

## 4. Apple App Store & Google Play Compliance
- **Apple Guideline `4.8`:** Sign in with Apple alongside Google OAuth.
- **Apple Guideline `5.1.1(v)` & Play Deletion:** In-app Delete Account + public `/delete-account` URL.
- **Apple Guideline `3.1.3(b)` / `3.1.3(d)`:** Subscriptions via IAP (`15%` tier under `$1M`) + Web multiplatform; real-time non-recorded 1:1 Master Scholar consultations via external billing (`Razorpay`/wire).
- **AI-Generated Content Policy:** In-app Report/Flag button on every AI response + moderation filters + funded reviewer test credentials.
- **Tax (India):** `18%` GST domestic; `0%` zero-rated USD export under `Form GST RFD-11` (LUT); scholar TDS under Income-tax Act 2025 `Sec 393` (confirm exact rate/classification with CA).

## 5. Draft Privacy Notice Summary (English & Hindi)
- **EN:** We collect your birth details, language preference, and chat/voice prompts solely to generate deterministic Vedic charts and AI-guided reflections. Your data is never sold, no ads are shown, and no financial documents (bank statements/ITR/Demat) are ever requested.
- **HI:** हम आपका जन्म विवरण, भाषा वरीयता और चैट/वॉइस प्रॉम्प्ट केवल वैदिक कुंडली और AI-आधारित मार्गदर्शन के लिए उपयोग करते हैं। आपका डेटा कभी बेचा नहीं जाता, ऐप में कोई विज्ञापन नहीं है, और कोई बैंक स्टेटमेंट/ITR/डीमैट दस्तावेज़ कभी नहीं माँगा जाता।
