# Launch-Day War Room Runbook (v3.0)

| Window | Key Gate |
| --- | --- |
| **T − 72h** | Run `pnpm preflight:prod`, verify DNS/TLS/HSTS, screenshot ElevenLabs Burst **OFF**, confirm Meta WA **UTILITY** template (`₹0.115/msg`). |
| **T − 24h** | Finalize Razorpay live webhook secret, test dry-run `n8n` alert (`Email + WA + Telegram`), verify daily encrypted PG backup restore. |
| **T − 0** | Release Play (`10%`) & Apple Phased Release (`1%`). Confirm Zero-Ad rendering, `/delete-account` reachable, SEBI/Crisis bypass live. |
| **T + 24h / 72h** | Monitor 5xx (`< 2%`), crash (`< 1.09%`), ANR (`< 0.47%`), AI spend vs `budget_guardrails`, and S0→S1 conversion. |

## Rollback Triggers (Immediate Halt)
- Crash rate `> 1.09%`, ANR `> 0.47%`, 5xx rate `> 2%`, or **any** SEBI / crisis-bypass leak (`>= 1` incident).
