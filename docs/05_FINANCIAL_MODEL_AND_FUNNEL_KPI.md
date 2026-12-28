# 05 — Financial Model & Funnel KPIs (v3.0)

**FX Snapshot:** `1 USD = ₹93.47395` (Dec 28, 2026)  
**Domestic Corporate Tax Rate:** `25.168%` (`22% + 10% surcharge + 4% cess` — Income-tax Act 2025, Section 200; confirm eligibility with CA)  
**Required PBT for `20%` PAT:** **`26.73%`**

## 1. Verified Unit Costs (Dec 28, 2026)

| Vendor / Metric | Rate | Notes |
| --- | --- | --- |
| `gemini-3.5-flash-lite` | `$0.30` in / `$0.03` cached / `$2.50` out per 1M tokens | 60% cached in: `₹0.0409` (120 out), `₹0.0480` (150 out), `₹0.0596` (200 out) |
| Sarvam Voice Agents (India) | `₹3.15/min` Growth (`16k–65k` min/mo, `₹49,999` min) | `₹3.50/min` PAYG; `₹3.00/min` Business (`65k–2L` min) |
| ElevenAgents (US/UK English) | `$0.08/min` + `$0.0029/min` LLM pass-through ≈ `₹7.75/min` | **Burst toggle MUST be OFF** (otherwise `$0.16/min` = `₹14.95/min`) |
| Razorpay Domestic Web | `2% + 18% GST = 2.36%` gross (`2.785%` on ex-GST base) | Intl cards `3% + GST`; intl wire `1%` (`₹1,000` flat `<₹1L`) |
| Apple / Play IAP | `15%` tier (first `$1M` annual proceeds) | Avoid crossing unmonitored into `30%` |
| Meta WhatsApp Utility Alert | `₹0.115/msg` excl. GST (India Oct 2026 card) | Never use Marketing (`₹0.8631/msg`) for ops alerts |

## 2. Target Steady-State P&L (`1,00,000` MAU: `75k` IN / `25k` US-UK)

| Line Item (Monthly, ex-GST) | Amount (₹) | % of Rev |
| --- | --- | --- |
| **S1 Starter Clarity** (`1,650` IN @ `₹199` + `800` GL @ `$4.99`) | `₹7,01,498` | `20.1%` |
| **S2 Pro Executive** (`720` IN @ `₹699` + `315` GL @ `$19.99`) | `₹10,91,871` | `31.2%` |
| **S3 1:1 Master Session** (`130` IN @ `₹5,000` + `57` GL @ `$120`) | `₹12,89,362` | `36.9%` |
| **S4 Private Circle** (`45` IN @ `₹5,000/m` + `20` GL @ `$100/m`) | `₹4,11,948` | `11.8%` |
| **Total Monthly Revenue** (`₹4.19 Cr/yr`) | **`₹34,94,679`** | `100.0%` |
| AI Text (`Gemini 3.5 Flash-Lite`) | `-₹17,745` | `0.5%` |
| AI Voice (`Sarvam` `17,018m` + `ElevenAgents` `7,008m`) | `-₹1,07,906` | `3.1%` |
| Scholar `50%` Split + S4 Quarterly Reviews | `-₹7,60,931` | `21.8%` |
| Payment/Store Fees + WebRTC (`₹12,716`) | `-₹2,59,687` | `7.4%` |
| **Gross Profit** | **`₹23,48,410`** | **`67.2%`** |
| Fixed OpEx (Team/RM `₹5.20L`, Ads `₹4.50L`, Infra `₹65k`, CA/Alerts `₹60k`) | `-₹10,95,000` | `31.3%` |
| **EBITDA** | **`₹12,53,410`** | **`35.9%`** |
| D&A (24-mo CapEx Amortization) | `-₹50,000` | `1.4%` |
| **PBT** | **`₹12,03,410`** | **`34.4%`** |
| Corporate Tax (`25.168%`) | `-₹3,02,874` | `8.7%` |
| **PAT (After All Costs & Tax)** (`₹1.08 Cr/yr`) | **`₹9,00,536`** | **`25.8%`** |

*India-Only Fallback (`1L` IN MAU):* Rev `₹18.75L/mo` → EBITDA `₹3.86L` (`20.6%`) → **PAT `₹2.55L/mo` (`13.6%`, `₹30.64L/yr`)**.

## 3. Monthly Budget Guardrail Caps (`budget_guardrails`)

| Category Key | Est. Spend (₹) | Monthly Cap (₹) | 70% Warn | 85% Crit | 100% Auto-Action |
| --- | --- | --- | --- | --- | --- |
| `ai_text` | `₹17,745` | `₹30,000` | `₹21,000` | `₹25,500` | `compact_context` |
| `ai_voice` | `₹1,07,906` | `₹1,35,000` | `₹94,500` | `₹1,14,750` | `route_sarvam_only` |
| `payment_fees` | `₹2,46,971` | `₹3,00,000` | `₹2,10,000` | `₹2,55,000` | `manual_review` |
| `paid_ads` | `₹4,50,000` | `₹5,00,000` | `₹3,50,000` | `₹4,25,000` | `manual_review` |
| `infra_sec` | `₹65,000` | `₹85,000` | `₹59,500` | `₹72,250` | `manual_review` |
| `scholar_payouts` | `₹7,60,931` | `₹8,50,000` | `₹5,95,000` | `₹7,22,500` | `manual_review` |
