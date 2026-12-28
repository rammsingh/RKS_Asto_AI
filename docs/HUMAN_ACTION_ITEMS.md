# Human Action Items (Founder / CA / Legal)

All engineering runs locally with mock adapters. Complete these external items before **production go-live**:

## 1. Brand, Domain & Trademark
- [ ] Finalize consumer brand name (e.g., `Nakshly`, `Sutraly`, `TaraSaathi`, or `RKS Astro`) and update `packages/shared/src/brand.ts`.
- [ ] Register `.com`, `.in`, `.ai` domains and matching social handles.
- [ ] File IP India Trademark (`Form TM-A`) for Classes **9, 42, 45** (and optionally 35, 41).
- [ ] Confirm final logo SVG/PNG asset from `https://rksglobal.co.in/`.

## 2. Store Accounts & Fee Tiers
- [ ] Enroll **Google Play Console** (`$25`) and explicitly opt into the **15% Service Fee Tier** (first `$1M/yr`).
- [ ] Enroll **Apple Developer Program** (`$99/yr`) and **App Store Small Business Program (15% tier)**.
- [ ] Prepare funded reviewer demo account credentials for Apple & Google reviewers.
- [ ] Complete Play Data Safety Form & Apple Privacy Nutrition Labels (disclosing Gemini/Sarvam/ElevenLabs ephemeral AI transfers).

## 3. Live API Credentials & Safety Toggles
- [ ] Create live **Gemini API** key (`gemini-3.5-flash-lite` — avoid `3.1-flash-lite`, earliest shutdown May 7, 2027).
- [ ] Activate **Sarvam Voice Agents** (Growth `₹3.15/min` or PAYG `₹3.50/min`).
- [ ] Activate **ElevenAgents** and **verify Burst Pricing toggle is OFF** (prevents `$0.16/min` billing).
- [ ] Set up **Google OAuth 2.0** client IDs + **Sign in with Apple** Services ID & key.
- [ ] Configure **AWS SES** / **Resend**, **Meta WhatsApp Cloud API Utility template** (`rks_budget_alert` — NOT Marketing), and **Telegram Bot**.
- [ ] Import `infra/n8n/budget_alert_workflow.json` and `infra/n8n/daily_margin_digest.json` into n8n Cloud.

## 4. Payments, Tax & Legal (CA / Counsel Sign-Off)
- [ ] Complete **Razorpay KYC** and configure live HMAC webhook secret.
- [ ] File annual **GST LUT (`Form GST RFD-11`)** before first USD export (0% zero-rated export).
- [ ] Confirm **Section 200 (Income-tax Act, 2025; old 115BAA) `25.168%` corporate tax** eligibility with CA.
- [ ] Confirm **TDS classification** on Master Scholar payouts under **Section 393** (`10%` professional vs `0.1%` e-commerce) and GST treatment.
- [ ] Finalize Privacy Policy, Terms of Service, Grievance Officer contact, Vendor DPAs, and Scholar NDA/DPA before **13 May 2027** (DPDP Phase 3 enforcement).
- [ ] Set up Mumbai HA PostgreSQL with daily encrypted off-site backups (E2E Object Storage or AWS Activate `$1,000` credit valid through `30-Sep-2028`) and run restore test.
