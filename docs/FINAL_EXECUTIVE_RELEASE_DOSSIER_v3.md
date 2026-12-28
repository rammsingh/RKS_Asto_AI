# Final Executive Release Dossier — RKS Astro & Clarity Platform (v3.0)

**Parent Company:** RKS Global AI Consulting Pvt. Ltd. (`rksglobal.co.in`, `director@rksglobal.co.in`)  
**Product Model:** **v3.0 — 5-Stage Smart Value Ladder Funnel (Zero Ads)**  
**FX Baseline:** `1 USD = ₹93.47` (Dec 28, 2026)  
**GitHub Repository Reference:** `https://github.com/rammsingh/RKS_Asto_AI` *(not pushed automatically)*

---

## Executive Verdict: **CONDITIONAL GO**

Local engineering, architecture, security exclusions, Red-Team safety tests, 17-locale registry, Section 393 TDS logic, formula-driven Excel tracker, and production builds are **GREEN**. Public production launch is **CONDITIONAL** on completing the external founder/CA/legal gates listed below (store 15% enrollments, live keys, macOS/Xcode 27 & Android SDK 37 binaries, Dec 31 Meta WA INR billing cutover, FY 27-28 GST LUT, and DPDP Phase 3 legal review).

---

## 1. 5-Stage Value Ladder Lock Table

| Stage | Tier | India (ex-GST / incl. 18% GST) | US / UK | Scale 1L MAU Target |
| --- | --- | --- | --- | --- |
| **S0** | `free` | `₹0` | `$0` | `75k` IN / `25k` US-UK (5 lifetime Qs, 0 free voice) |
| **S1** | `starter` | `₹199/mo` (`₹234.82`) | `$4.99/mo` | `1,650` IN / `800` GL (`₹7,01,498/mo`) |
| **S2** | `pro` | `₹699/mo` / `₹5,999/yr` | `$19.99/mo` / `$179/yr` | `720` IN / `315` GL (`₹10,91,871/mo`) |
| **S3** | `session_1to1` | `₹5,000` (`₹5,900`) | `$120` | `130` IN / `57` GL (`₹12,89,362/mo`) |
| **S4** | `private_circle` *(flag OFF Day 1)* | `₹60,000/yr` (`₹70,800`) | `$1,200/yr` | `45` IN / `20` GL (`₹4,11,948/mo`) |

**Scale Target P&L (1L MAU):** Revenue `₹34,94,679/mo` · Total Cost incl. D&A `₹22,91,269/mo` · **EBITDA `35.9%`** · **PAT `25.8%`** (`₹9,00,536/mo` after `25.168%` Sec 200 tax).

---

## 2. Clean-Room Verification Results (Actual Executed Outputs)

| Check / Command | Result | Actual Output Summary |
| --- | --- | --- |
| `AGENTS.md` size | **PASS** | `5,491` bytes (well below `12,000`-byte target & `24,000`-byte cap) |
| Exclusion audit (`swisseph`, `admob`, `adsense`, uploads) | **PASS** | **0 matches** across all source & `package.json` files |
| `pnpm.cmd install --no-frozen-lockfile` | **PASS** | `+236` packages installed cleanly |
| `pnpm.cmd build` (all 4 packages) | **PASS** | `@rks/shared`, `@rks/astrology`, `@rks/api`, `@rks/web-mobile` (`dist/` built) |
| `pnpm.cmd typecheck` / `lint` | **PASS** | Zero TypeScript errors across all 4 packages |
| `pnpm.cmd test` (incl. Red-Team & Evals) | **PASS** | **23 / 23 tests passed** (`7` shared, `3` astrology, `5` API integration, `5` Red-Team covering 30 SEBI + 25 Crisis prompts, `3` Marketing/17-Locale/TDS evals) |
| `node infra/load/smoke.mjs` (200 runs) | **PASS** | **`p50=0.14ms` · `p95=0.54ms` · `p99=0.92ms`** (SLO `<100ms` p95) |
| `pnpm.cmd i18n:check` | **PASS** | `17` locales registered (`od-IN` mapped, `ur-IN` RTL) |
| `pnpm.cmd preflight:prod` | **PASS** | `5/5` dev checks green (`gemini-3.5-flash-lite`, Burst OFF) |
| `pnpm.cmd eval:ai` | **PASS** | `8 / 8` Red-Team & Evals tests passed (`258ms`) |
| `python infra/scripts/build_v3_tracker.py` | **PASS** | Generated [`docs/RKS_Astro_v3_Value_Ladder_Master_Tracker.xlsx`](file:///c:/Projects/Github/RKS_AI_Astro/docs/RKS_Astro_v3_Value_Ladder_Master_Tracker.xlsx) (6 live-formula sheets) |
| `pnpm.cmd audit --prod` (online) | **PASS** | **`No known vulnerabilities found`** (`zod@^4.6.6` patched `GHSA-mrhx-c7xc-m3w5`) |
| `apps/api/src/db/pool.ts` + `/healthz`, `/readyz` | **PASS** | Lazy singleton `pg` pool wired with SSL in prod & parameterized `SELECT $1::int` |
| Native Xcode 27 / Android SDK 37 binary build | **SKIPPED** | Requires macOS / Android Studio host |
| Docker PG backup/restore drill | **PENDING HOST** | `docker` not installed on this Windows host; run on VPS/Linux host |

---

## 3. Deadline-Sorted Human Action Checklist

1. **Dec 31, 2026** — Meta WhatsApp India INR billing cutover + `UTILITY` template (`₹0.115/msg`).
2. **Jan 1, 2027** — Keep `gemini-3.5-flash-lite` pinned with shared system-prompt cache only.
3. **Jan 12, 2027** — Apple App Store new Age Rating questionnaire + 15% Small Business enrollment.
4. **Feb 15, 2027** — Google Play R8/DEX optimization (`>=25%` coverage on `10 MB+` DEX).
5. **Mar 31, 2027** — Renew FY 2027-28 GST LUT (`Form GST RFD-11`) before April 1.
6. **Apr 2027** — Compile & upload iOS binary with **Xcode 27 / iOS 27 SDK** (SPM-only).
7. **May 7, 2027** — Confirm zero dependency on `gemini-3.1-flash-lite`.
8. **May 13, 2027** — Complete DPDP Act 2023 & Rules 2025 Phase III (`G.S.R. 843(E)` / `846(E)`) legal sign-off.
9. **Sep 30, 2028** — AWS Activate `$1,000` credit expiry check.

---

## 4. 4-Party Executive Sign-Off

| Role | Name | Status | Date |
| --- | --- | --- | --- |
| **Founder** | Ramakant Singh (`director@rksglobal.co.in`) | Pending | __________ |
| **Tech Lead** | TBD | Pending | __________ |
| **Chartered Accountant** | TBD (Sec 200 tax, Sec 393/397(2) TDS, GST/LUT) | Pending | __________ |
| **Legal / DPO** | TBD (DPDP Phase 3, SEBI, Store policies) | Pending | __________ |

See also: [`docs/RKS_Astro_v3_Final_SignOff_Matrix.csv`](file:///c:/Projects/Github/RKS_AI_Astro/docs/RKS_Astro_v3_Final_SignOff_Matrix.csv) and [`docs/HUMAN_ACTION_ITEMS.md`](file:///c:/Projects/Github/RKS_AI_Astro/docs/HUMAN_ACTION_ITEMS.md).
