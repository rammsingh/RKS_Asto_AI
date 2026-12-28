---
trigger: glob
globs: ["apps/api/**/*.ts", "packages/shared/**/*.ts"]
description: "Backend API security, RBAC, parameterized SQL, encryption, and webhook HMAC rules"
---

# Backend Security Rules

1. **Parameterized SQL Only:** Never interpolate variables into SQL strings. Always use `$1, $2, ...` placeholders with `pg`.
2. **Input Validation:** Every route handler must validate `body`, `params`, and `query` with `zod`.
3. **Authentication & RBAC:**
   - Access JWTs short-lived (15 min); refresh tokens rotatable (30 days).
   - Enforce role checks (`super_admin`, `finance`, `scholar_ops`, `rm_lead`, `legal_dpo`, `user`, `scholar`) via reusable middleware.
   - Write an immutable `admin_audit_logs` row on every sensitive admin mutation.
4. **Encryption & Secrets:**
   - Encrypt sensitive PII (scholar PAN, masked KYC metadata, private notes) with AES-256-GCM (`packages/shared/src/crypto.ts`).
   - Never return secrets, API keys, or raw PAN in API responses.
5. **Webhooks & Idempotency:**
   - Verify HMAC signatures on Razorpay, ElevenAgents, Sarvam, and n8n callbacks.
   - Enforce `UNIQUE` `gateway_ref` / event ID constraints before crediting entitlements or ledger balances.
6. **Zero Financial Document Uploads:** Never create multipart upload endpoints for bank statements, ITRs, Demat screenshots, or raw Aadhaar.
