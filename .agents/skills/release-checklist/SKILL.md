---
name: release-checklist
description: "Execute the v3.0 pre-release verification, security audit, and compliance check"
---

# v3.0 Release Verification Checklist

1. Run `pnpm.cmd lint`, `pnpm.cmd typecheck`, `pnpm.cmd test`, and `pnpm.cmd build`.
2. Verify strict exclusions via grep/PowerShell search:
   - Zero `swisseph` references in `package.json` or source imports.
   - Zero `admob` / `adsense` SDK dependencies.
   - Zero financial document upload routes (`/bank-statement`, `/itr`, `/demat`).
   - Zero hardcoded API keys, JWT secrets, or live PAN numbers.
3. Verify `budget_guardrails` caps match `docs/05_FINANCIAL_MODEL_AND_FUNNEL_KPI.md`.
4. Confirm `enable_stage4_retainer` defaults to `false` for Day-1 launch.
5. Check `docs/HUMAN_ACTION_ITEMS.md` for pending founder/CA/legal sign-offs before live deploy.
