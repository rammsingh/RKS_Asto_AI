# WhatsApp & Email Lifecycle Templates — RKS Astro (v3.0)

## Strict Category Separation (India Oct 2026 Rate Card)
- **UTILITY Templates (`₹0.115/msg` ex-GST):** Strictly transactional, zero promotional language:
  1. `rks_budget_alert` — Budget threshold warning (`70%` / `85%` / `100%`) sent to Admin.
  2. `rks_booking_confirmed` — S3 1:1 Master Scholar booking confirmation + time + link.
  3. `rks_invoice_ready` — Sequential GST invoice PDF ready (`RKS/26-27/xxxxx`).
  4. `rks_session_reminder_1h` — Calm reminder 1 hour prior to scheduled 1:1 session.
  5. `rks_payment_grace` — Calm failed-renewal / grace-period notice.
- **MARKETING Templates (`₹0.8631/msg` ex-GST):** Opt-in `marketing` consent ONLY, max 1–2/month, suppressed immediately on any crisis `moderation_events` flag. Prefer **email first** (AWS SES `$0.10/1,000` emails) to preserve margin.

## Lifecycle Email Cadence (S0 → S3)
- **Day 0 (S0):** Welcome + deterministic Lagna/Moon summary + link to 5 complimentary questions.
- **Day 2 (S0):** Current Vimshottari Dasha overview (non-fearful).
- **Day 5 (S0 → S1):** Soft intro to *Starter Clarity* (`₹199/mo` | `$4.99/mo`).
- **Quota / Vault Trigger (S1 → S2):** Highlight annual *Pro Executive* (`₹5,999/yr` | `$179/yr`) to avoid billing churn.
- **Post-Milestone (S2 → S3):** Calm invite to book a live non-recorded 1:1 Master Scholar (`₹5,000` | `$120`).
