---
name: generate-migration
description: "Create a new versioned PostgreSQL migration in db/migrations and update schema documentation"
---

# Generate PostgreSQL Migration

1. Inspect `db/migrations/` to determine the next sequential prefix (e.g., `002_...sql`).
2. Follow `.agents/rules/database-migrations.md`:
   - `UUID` primary keys (`gen_random_uuid()`).
   - `NUMERIC(12,2)` for money, `INTEGER` for seconds.
   - Explicit `CHECK` constraints, foreign keys, and indexes on hot lookup columns.
   - Document retention/DPDP deletion behavior in a SQL comment header.
3. Update `docs/04_DATABASE_SCHEMA_v3.md` with the new table/column definitions.
4. Run `pnpm.cmd test` or dry-run SQL syntax verification to confirm no regressions.
