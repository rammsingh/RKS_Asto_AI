import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation

wb = openpyxl.Workbook()

# Color palette — Quiet-Luxury Navy / Slate / Gold / Ivory
NAVY = "1E293B"
SLATE = "334155"
GOLD_LIGHT = "FEF3C7"
TEAL_LIGHT = "CCFBF1"
INPUT_BG = "FFFDF5"
ALT_ROW = "F4F6F9"
WHITE = "FFFFFF"
RED_LIGHT = "FEE2E2"

thin = Side(border_style="thin", color="CBD5E1")
border_all = Border(left=thin, right=thin, top=thin, bottom=thin)

def style_banner(ws, cell_range, text, bg=NAVY, fg=WHITE, size=13, bold=True):
    ws.merge_cells(cell_range)
    top_left = cell_range.split(":")[0]
    c = ws[top_left]
    c.value = text
    c.font = Font(name="Calibri", size=size, bold=bold, color=fg)
    c.fill = PatternFill("solid", fgColor=bg)
    c.alignment = Alignment(horizontal="left", vertical="center", indent=1, wrap_text=True)

def style_header(row_cells):
    for c in row_cells:
        c.font = Font(name="Calibri", size=10, bold=True, color=WHITE)
        c.fill = PatternFill("solid", fgColor=SLATE)
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c.border = border_all

# ==============================================================================
# SHEET 1: Dashboard
# ==============================================================================
ws_dash = wb.active
ws_dash.title = "Dashboard"
ws_dash.views.sheetView[0].showGridLines = False

style_banner(ws_dash, "A1:H1", "RKS Astro — v3.0 Value Ladder Master Tracker & Executive Dashboard", NAVY, WHITE, 14)
style_banner(ws_dash, "A2:H2", "RKS Global AI Consulting Pvt. Ltd. | Zero-Ad 5-Stage Funnel | FX: $1 = ₹93.47 (28 Dec 2026) | Corp Tax: 25.168% (Sec 200)", SLATE, WHITE, 9, False)
ws_dash.row_dimensions[1].height = 30
ws_dash.row_dimensions[2].height = 20

kpis = [
    ("A4:B4", "A5:B5", "Scale Revenue / mo (1L MAU)", "='Funnel_&_PnL_1L_MAU'!D20", "₹#,##0"),
    ("C4:D4", "C5:D5", "Scale EBITDA Margin", "='Funnel_&_PnL_1L_MAU'!D27", "0.0%"),
    ("E4:F4", "E5:F5", "Scale PAT After Tax / mo", "='Funnel_&_PnL_1L_MAU'!D30", "₹#,##0"),
    ("G4:H4", "G5:H5", "Scale PAT Margin (Floor ≥20%)", "='Funnel_&_PnL_1L_MAU'!D31", "0.0%"),
]
for h_rng, v_rng, label, formula, num_fmt in kpis:
    style_banner(ws_dash, h_rng, label, SLATE, WHITE, 10, True)
    ws_dash.merge_cells(v_rng)
    c = ws_dash[v_rng.split(":")[0]]
    c.value = formula
    c.number_format = num_fmt
    c.font = Font(name="Calibri", size=16, bold=True, color=NAVY)
    c.fill = PatternFill("solid", fgColor=TEAL_LIGHT)
    c.alignment = Alignment(horizontal="center", vertical="center")
ws_dash.row_dimensions[4].height = 22
ws_dash.row_dimensions[5].height = 34

style_banner(ws_dash, "A7:H7", "='Launch_Checklist_v3'!A2", GOLD_LIGHT, NAVY, 10, True)
ws_dash.row_dimensions[7].height = 24

ws_dash.append([])
ws_dash.append(["Metric", "Value", "Reference / Target"])
style_header(ws_dash[9])
dash_rows = [
    ["Checklist Total Tasks", "=COUNTA(Launch_Checklist_v3!A5:A24)", "Prompts #1–#5 Consolidated"],
    ["Checklist Completed", "=COUNTIF(Launch_Checklist_v3!F5:F24,\"Completed\")", "Live count"],
    ["Checklist % Complete", "=IFERROR(B11/B10,0)", "0.0%"],
    ["Monthly Budget Cap Total (₹)", "=SUM(Budget_Alert_Engine!C5:C10)", "6 Guardrail Categories"],
    ["Launch Test Paid Ads / mo (₹)", "=SUM(Marketing_90d_Spend!B5:B9)", "Months 1–3 Test Budget"],
    ["Scale Paid Ads / mo (₹)", "=SUM(Marketing_90d_Spend!C5:C9)", "1L MAU Target (Hard Cap ₹5L)"],
]
for i, r in enumerate(dash_rows, start=10):
    ws_dash.cell(i, 1, r[0]).border = border_all
    val_c = ws_dash.cell(i, 2, r[1])
    val_c.border = border_all
    val_c.number_format = "0.0%" if i == 12 else ("₹#,##0" if i >= 13 else "0")
    ws_dash.cell(i, 3, r[2]).border = border_all

for col, w in [("A", 28), ("B", 20), ("C", 28), ("D", 16), ("E", 16), ("F", 16), ("G", 16), ("H", 16)]:
    ws_dash.column_dimensions[col].width = w

# ==============================================================================
# SHEET 2: Funnel_&_PnL_1L_MAU (Live Editable Formulas)
# ==============================================================================
ws_pnl = wb.create_sheet("Funnel_&_PnL_1L_MAU")
ws_pnl.views.sheetView[0].showGridLines = False

style_banner(ws_pnl, "A1:E1", "RKS Astro v3.0 — 5-Stage Value Ladder Funnel & Monthly P&L (Live Formulas)", NAVY, WHITE, 13)
ws_pnl.row_dimensions[1].height = 28

ws_pnl["A3"], ws_pnl["B3"] = "FX Rate (INR / USD)", 93.47395
ws_pnl["B3"].fill = PatternFill("solid", fgColor=INPUT_BG)
ws_pnl["B3"].number_format = "₹#,##0.0000"
ws_pnl["C3"], ws_pnl["D3"] = "Corp Tax Rate (Sec 200)", 0.25168
ws_pnl["D3"].fill = PatternFill("solid", fgColor=INPUT_BG)
ws_pnl["D3"].number_format = "0.000%"

headers_pnl = ["Line Item (Monthly, ex-GST)", "Cons. 50k MAU", "Opt. 50k MAU", "Scale 1L MAU (75k/25k)", "Basis / Notes"]
for j, h in enumerate(headers_pnl, start=1):
    ws_pnl.cell(5, j, h)
style_header(ws_pnl[5])

# Exact verified input counts & revenues
pnl_items = [
    ("India MAU (S0 Free)", 40000, 40000, 75000, "Free discovery, 5 lifetime AI Qs", "0"),
    ("US/UK MAU (S0 Free)", 10000, 10000, 25000, "Free discovery, 5 lifetime AI Qs", "0"),
    ("S1 Paid Users (India ₹199)", 600, 1000, 1650, "Starter Clarity", "0"),
    ("S1 Paid Users (US/UK $4.99)", 260, 350, 800, "Starter Clarity", "0"),
    ("S2 Paid Users (India ₹699)", 230, 380, 720, "Pro Executive", "0"),
    ("S2 Paid Users (US/UK $19.99)", 85, 125, 315, "Pro Executive", "0"),
    ("S3 1:1 Sessions (India ₹5,000)", 34, 76, 130, "Master Scholar 1:1", "0"),
    ("S3 1:1 Sessions (US/UK $120)", 13, 25, 57, "Master Scholar 1:1", "0"),
    ("S4 Retainers (India ₹5,000/mo)", 10, 20, 45, "Private Circle (₹60k/yr)", "0"),
    ("S4 Retainers (US/UK $100/mo)", 4, 8, 20, "Private Circle ($1,200/yr)", "0"),
    ("S1 Revenue (₹)", "=B8*199+B9*4.99*$B$3", "=C8*199+C9*4.99*$B$3", "=D8*199+D9*4.99*$B$3", "Auto-calculated", "₹#,##0"),
    ("S2 Revenue (₹)", "=B10*699+B11*19.99*$B$3", "=C10*699+C11*19.99*$B$3", "=D10*699+D11*19.99*$B$3", "Auto-calculated", "₹#,##0"),
    ("S3 Revenue (₹)", "=B12*5000+B13*120*$B$3", "=C12*5000+C13*120*$B$3", "=D12*5000+D13*120*$B$3", "Auto-calculated", "₹#,##0"),
    ("S4 Revenue (₹)", "=B14*5000+B15*100*$B$3", "=C14*5000+C15*100*$B$3", "=D14*5000+D15*100*$B$3", "Auto-calculated", "₹#,##0"),
    ("TOTAL REVENUE (₹)", "=SUM(B16:B19)", "=SUM(C16:C19)", "=SUM(D16:D19)", "Ex-GST monthly", "₹#,##0"),
    ("AI Text + Voice Cost (₹)", 48500, 72500, 125651, "Gemini 3.5 FL + Sarvam ₹3.15 + Eleven (Burst OFF)", "₹#,##0"),
    ("Scholar Payouts + Reviews (₹)", "=B18*0.5+B14*1250+B15*3000", "=C18*0.5+C14*1250+C15*3000", "=D18*0.5+D14*1250+D15*3000", "50/50 split + S4 reviews", "₹#,##0"),
    ("Store/PG Fees + WebRTC (₹)", "=B16*0.15+B17*0.0875+B18*0.02785+B19*0.025+(B12+B13)*68", "=C16*0.15+C17*0.0875+C18*0.02785+C19*0.025+(C12+C13)*68", "=D16*0.15+D17*0.0875+D18*0.02785+D19*0.025+(D12+D13)*68", "15% IAP / 2.5% Web / ₹68 RTC", "₹#,##0"),
    ("TOTAL VARIABLE COST (₹)", "=SUM(B21:B23)", "=SUM(C21:C23)", "=SUM(D21:D23)", "Variable costs", "₹#,##0"),
    ("Fixed OpEx (Team/Ads/Infra/CA)", 545000, 675000, 1095000, "Incl. Paid Ads", "₹#,##0"),
    ("EBITDA (₹)", "=B20-B24-B25", "=C20-C24-C25", "=D20-D24-D25", "Operating profit", "₹#,##0"),
    ("EBITDA Margin %", "=IFERROR(B26/B20,0)", "=IFERROR(C26/C20,0)", "=IFERROR(D26/D20,0)", "Target ≥ 35%", "0.0%"),
    ("D&A (CapEx Amort 24-mo)", 35000, 40000, 50000, "Monthly amortization", "₹#,##0"),
    ("Corp Tax (25.168%)", "=MAX(0,(B26-B28)*$D$3)", "=MAX(0,(C26-C28)*$D$3)", "=MAX(0,(D26-D28)*$D$3)", "Sec 200 ITA 2025", "₹#,##0"),
    ("PAT After Tax (₹/mo)", "=B26-B28-B29", "=C26-C28-C29", "=D26-D28-D29", "Net profit after tax", "₹#,##0"),
    ("PAT Margin %", "=IFERROR(B30/B20,0)", "=IFERROR(C30/C20,0)", "=IFERROR(D30/D20,0)", "Target Floor ≥ 20%", "0.0%"),
    ("Annualized PAT (₹)", "=B30*12", "=C30*12", "=D30*12", "12-month run rate", "₹#,##0"),
]

for idx, (label, b, c, d, note, fmt) in enumerate(pnl_items, start=6):
    ws_pnl.cell(idx, 1, label).border = border_all
    for col_i, val in [(2, b), (3, c), (4, d)]:
        cell = ws_pnl.cell(idx, col_i, val)
        cell.number_format = fmt
        cell.border = border_all
        if isinstance(val, (int, float)) and idx <= 15:
            cell.fill = PatternFill("solid", fgColor=INPUT_BG)
    ws_pnl.cell(idx, 5, note).border = border_all
    if label.startswith(("TOTAL", "EBITDA (₹)", "PAT After")):
        for col_i in range(1, 6):
            ws_pnl.cell(idx, col_i).font = Font(name="Calibri", size=10, bold=True)
            ws_pnl.cell(idx, col_i).fill = PatternFill("solid", fgColor=TEAL_LIGHT if "PAT" in label else "E2E8F0")

for col, w in [("A", 32), ("B", 18), ("C", 18), ("D", 22), ("E", 34)]:
    ws_pnl.column_dimensions[col].width = w

# ==============================================================================
# SHEET 3: Budget_Alert_Engine
# ==============================================================================
ws_b = wb.create_sheet("Budget_Alert_Engine")
ws_b.views.sheetView[0].showGridLines = False
style_banner(ws_b, "A1:H1", "Real-Time Budget Guardrails & Alert Engine (70% Email / 85% WA+TG / 100% Auto-Action)", NAVY, WHITE, 12)
headers_b = ["Category Key", "Display Name", "Monthly Cap (₹)", "MTD Spend Input (₹)", "% Used", "Alert Status", "70% Warn (₹)", "85% Crit (₹)"]
for j, h in enumerate(headers_b, start=1):
    ws_b.cell(4, j, h)
style_header(ws_b[4])

caps = [
    ("ai_text", "AI Text (Gemini 3.5 Flash-Lite)", 30000, 17745),
    ("ai_voice", "AI Voice (Sarvam + ElevenAgents)", 135000, 107906),
    ("payment_fees", "Payment & Store Fees", 300000, 246971),
    ("paid_ads", "Paid Acquisition & Retargeting", 500000, 450000),
    ("infra_sec", "Infrastructure, Backups & Security", 85000, 65000),
    ("scholar_payouts", "Master Scholar Payouts & Reviews", 850000, 760931),
]
for i, (k, name, cap, est) in enumerate(caps, start=5):
    ws_b.cell(i, 1, k).border = border_all
    ws_b.cell(i, 2, name).border = border_all
    c_cap = ws_b.cell(i, 3, cap); c_cap.number_format = "₹#,##0"; c_cap.border = border_all; c_cap.fill = PatternFill("solid", fgColor=INPUT_BG)
    c_mtd = ws_b.cell(i, 4, est); c_mtd.number_format = "₹#,##0"; c_mtd.border = border_all; c_mtd.fill = PatternFill("solid", fgColor=INPUT_BG)
    c_pct = ws_b.cell(i, 5, f"=IFERROR(D{i}/C{i},0)"); c_pct.number_format = "0.0%"; c_pct.border = border_all
    c_st = ws_b.cell(i, 6, f'=IF(E{i}>=1,"CAP 100%",IF(E{i}>=0.85,"CRIT 85%",IF(E{i}>=0.7,"WARN 70%","OK")))'); c_st.border = border_all
    c_w = ws_b.cell(i, 7, f"=C{i}*0.7"); c_w.number_format = "₹#,##0"; c_w.border = border_all
    c_cr = ws_b.cell(i, 8, f"=C{i}*0.85"); c_cr.number_format = "₹#,##0"; c_cr.border = border_all

for col, w in [("A", 18), ("B", 34), ("C", 16), ("D", 18), ("E", 12), ("F", 14), ("G", 15), ("H", 15)]:
    ws_b.column_dimensions[col].width = w

# ==============================================================================
# SHEET 4: Marketing_90d_Spend
# ==============================================================================
ws_m = wb.create_sheet("Marketing_90d_Spend")
ws_m.views.sheetView[0].showGridLines = False
style_banner(ws_m, "A1:E1", "Paid Meta & Google Ads Budget Plan (India + US/UK)", NAVY, WHITE, 12)
for j, h in enumerate(["Channel", "Launch Test / mo (₹)", "Scale 1L MAU / mo (₹)", "Scale Share %", "Notes"], start=1):
    ws_m.cell(4, j, h)
style_header(ws_m[4])
m_rows = [
    ("India Meta (IG/FB Reels + CTWA)", 50000, 135000, "7-day CTWA window"),
    ("India Google Search", 35000, 90000, "Service-intent keywords"),
    ("US/UK Meta (Diaspora/Clarity)", 35000, 112500, "en-US / en-GB variants"),
    ("US/UK Google Search", 20000, 90000, "High-intent natal/Vedic"),
    ("Creative Testing & Refresh", 10000, 22500, "Policy-safe assets"),
]
for i, (ch, l, s, note) in enumerate(m_rows, start=5):
    ws_m.cell(i, 1, ch).border = border_all
    cl = ws_m.cell(i, 2, l); cl.number_format = "₹#,##0"; cl.border = border_all; cl.fill = PatternFill("solid", fgColor=INPUT_BG)
    cs = ws_m.cell(i, 3, s); cs.number_format = "₹#,##0"; cs.border = border_all; cs.fill = PatternFill("solid", fgColor=INPUT_BG)
    cp = ws_m.cell(i, 4, f"=IFERROR(C{i}/SUM($C$5:$C$9),0)"); cp.number_format = "0.0%"; cp.border = border_all
    ws_m.cell(i, 5, note).border = border_all
ws_m.cell(10, 1, "TOTAL").font = Font(bold=True)
ws_m.cell(10, 2, "=SUM(B5:B9)").number_format = "₹#,##0"
ws_m.cell(10, 3, "=SUM(C5:C9)").number_format = "₹#,##0"
ws_m.cell(10, 4, "=SUM(D5:D9)").number_format = "0.0%"
for col, w in [("A", 32), ("B", 20), ("C", 22), ("D", 14), ("E", 28)]:
    ws_m.column_dimensions[col].width = w

# ==============================================================================
# SHEET 5: Launch_Checklist_v3
# ==============================================================================
ws_cl = wb.create_sheet("Launch_Checklist_v3")
ws_cl.views.sheetView[0].showGridLines = False
style_banner(ws_cl, "A1:G1", "RKS Astro v3.0 — Consolidated Go-Live Checklist (Prompts #1–#5)", NAVY, WHITE, 12)
style_banner(ws_cl, "A2:G2", '=CONCATENATE("Total: ",COUNTA(A5:A24)," | Completed: ",COUNTIF(F5:F24,"Completed")," | Pending: ",COUNTIF(F5:F24,"Pending")," | In Progress: ",COUNTIF(F5:F24,"In Progress"))', GOLD_LIGHT, NAVY, 10, True)
for j, h in enumerate(["ID", "Area", "Item", "Priority", "Owner", "Status", "Notes"], start=1):
    ws_cl.cell(4, j, h)
style_header(ws_cl[4])

cl_items = [
    ("c1", "Core", "pnpm monorepo, Docker PG 16 + Redis 7 & CI", "P0", "Tech Lead", "Completed", "Verified build/lint/test"),
    ("c2", "Core", "MIT astronomy-engine Vedic calculator (10 charts)", "P0", "Full-Stack", "Completed", "No swisseph/AGPL"),
    ("c3", "Auth", "Google OAuth + Sign in with Apple + device_id_hash", "P0", "Full-Stack", "Completed", "Apple 4.8 compliant"),
    ("c4", "AI", "Gemini 3.5 Flash-Lite pinned (no ElevenAgents text)", "P0", "Full-Stack", "Completed", "Shared prompt cache"),
    ("c5", "Voice", "Hybrid Sarvam (₹3.15) + ElevenAgents (Burst OFF)", "P0", "Full-Stack", "Completed", "S0 = 0 free voice"),
    ("c6", "Safety", "30+ SEBI & 25+ Crisis Red-Team tests passing", "P0", "QA", "Completed", "Tele-MANAS/112/988"),
    ("c7", "Vault", "Family Vault DPDP Sec 6 & Sec 9 <18 guards", "P0", "Full-Stack", "Completed", "Tier-capped profiles"),
    ("c8", "Billing", "Sequential GST invoices + LUT + idempotency", "P0", "Full-Stack", "Completed", "RKS/26-27/xxxxx"),
    ("c9", "Guard", "BudgetGuardService 70/85/100 + n8n workflows", "P0", "Tech Lead", "Completed", "Email/WA/TG"),
    ("c10", "SEO", "robots.txt, sitemap.xml, llms.txt public pages", "P1", "Growth", "Completed", "Zero private chat ads"),
    ("c11", "i18n", "17-locale registry (od-IN Sarvam, ur-IN RTL)", "P1", "Full-Stack", "Completed", "Native QA pending"),
    ("c12", "Tax", "Section 393 TDS & 20% no-PAN fallback engine", "P0", "CA / Legal", "Completed", "CA confirmation req"),
    ("c13", "Ops", "Production preflight script (preflight.ts)", "P0", "Tech Lead", "Completed", "Burst/WA checks"),
    ("c14", "Store", "Google Play 15% tier enrollment", "P0", "Founder", "Pending", "External console"),
    ("c15", "Store", "Apple Small Business 15% tier enrollment", "P0", "Founder", "Pending", "External console"),
    ("c16", "Live", "Verify ElevenLabs Burst Pricing toggle OFF", "P0", "Founder", "Pending", "Before live voice"),
    ("c17", "Live", "Meta WhatsApp Utility INR cutover (Dec 31, 2026)", "P0", "Founder", "Pending", "₹0.115/msg utility"),
    ("c18", "Tax", "Razorpay KYC + FY 27-28 GST LUT RFD-11", "P0", "CA / Legal", "Pending", "By Mar 31, 2027"),
    ("c19", "Store", "Native Xcode 27 / Android SDK 37 binary build", "P0", "Tech Lead", "Pending", "Run on macOS/SDK"),
    ("c20", "DPDP", "DPDP Phase 3 legal sign-off (May 13, 2027)", "P0", "CA / Legal", "Pending", "G.S.R. 843/846(E)"),
]
for i, row in enumerate(cl_items, start=5):
    for j, val in enumerate(row, start=1):
        c = ws_cl.cell(i, j, val)
        c.border = border_all

dv = DataValidation(type="list", formula1='"Completed,In Progress,Pending,Blocked"', allow_blank=False)
ws_cl.add_data_validation(dv)
dv.add("F5:F24")
for col, w in [("A", 8), ("B", 12), ("C", 46), ("D", 10), ("E", 14), ("F", 14), ("G", 28)]:
    ws_cl.column_dimensions[col].width = w

# ==============================================================================
# SHEET 6: Lists_&_Tax_Dates
# ==============================================================================
ws_d = wb.create_sheet("Lists_&_Tax_Dates")
ws_d.views.sheetView[0].showGridLines = False
style_banner(ws_d, "A1:C1", "Key Compliance, Pricing & Platform Dates (Verified Dec 28, 2026)", NAVY, WHITE, 12)
for j, h in enumerate(["Date", "Milestone / Regulation", "Action Required"], start=1):
    ws_d.cell(3, j, h)
style_header(ws_d[3])
dates = [
    ("31-Dec-2026", "Meta WhatsApp INR Billing Cutover", "Confirm UTILITY template billing in INR (₹0.115/msg)"),
    ("01-Jan-2027", "Cloudflare R2 & Gemini 3.6/3.8 Price Note", "Keep text strictly pinned to gemini-3.5-flash-lite"),
    ("15-Feb-2027", "Google Play DEX Optimization", "Ensure R8 release build >= 25% DEX optimization"),
    ("31-Mar-2027", "FY 2027-28 GST LUT (Form RFD-11)", "Renew before April 1, 2027 for 0% USD exports"),
    ("Apr-2027", "Apple Xcode 27 / iOS 27 SDK Mandate", "Compile iOS Capacitor 9 SwiftUI SPM binary on macOS"),
    ("07-May-2027", "Gemini 3.1 Flash-Lite Earliest Shutdown", "Confirm zero references to 3.1-flash-lite"),
    ("13-May-2027", "DPDP Act 2023 & Rules 2025 (Phase 3)", "Full Data Fiduciary obligations enforceable (G.S.R. 843/846(E))"),
    ("30-Sep-2028", "AWS Activate $1,000 Credit Expiry", "Use for staging, backups, and SES alert emails"),
]
for i, r in enumerate(dates, start=4):
    for j, v in enumerate(r, start=1):
        c = ws_d.cell(i, j, v)
        c.border = border_all
for col, w in [("A", 16), ("B", 38), ("C", 48)]:
    ws_d.column_dimensions[col].width = w

out_path = "docs/RKS_Astro_v3_Value_Ladder_Master_Tracker.xlsx"
wb.save(out_path)
print("Successfully generated:", out_path)
