---
trigger: glob
globs: ["db/**/*.sql"]
description: "PostgreSQL 16+ migration conventions, naming, constraints, and retention rules"
---

# Database Migration Rules

1. **Numbered Versioned SQL:** Name migrations `YYYYMMDD_NN_description.sql` (or `001_...sql` sequential ordering) and make them deterministic and idempotent where appropriate (`IF NOT EXISTS` for extensions/indexes).
2. **Data Types:**
   - Primary keys: `UUID DEFAULT gen_random_uuid()`.
   - Money: `NUMERIC(12,2)` (never `FLOAT`/`DOUBLE`).
   - Voice/allowance balances: `INTEGER` seconds (`CHECK >= 0`).
   - Timestamps: `TIMESTAMPTZ NOT NULL DEFAULT NOW()`.
3. **Integrity & Audit:**
   - Use `CHECK` constraints for enums/states.
   - Use `ON DELETE RESTRICT` on financial/tax/ledger tables to preserve Rule 8(3) and GST retention; `ON DELETE CASCADE` on deletable personal data (`chat_messages`, `dpdp_consent_logs` only if anonymized/retained appropriately — document holds explicitly).
4. **Sensitive Columns:** Store PAN and private notes as `BYTEA` (AES-256-GCM encrypted in app layer).
5. **No Seeded Prod Credentials:** Demo accounts and invite codes live strictly in `db/seeds/` and execute only when `NODE_ENV !== 'production'`.
