-- RKS Astro v3.1 — Private Encrypted Chart Notes & Scholar Worksheet
-- Notes are encrypted with AES-256-GCM at the application layer before storage.
-- Accessible strictly to the chart owner or an assigned Master Scholar during an active S3/S4 engagement.

CREATE TABLE IF NOT EXISTS chart_notes (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  vault_profile_id  UUID NULL REFERENCES kundli_profiles(id) ON DELETE SET NULL,
  author_user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  author_role       TEXT NOT NULL CHECK (author_role IN ('owner', 'scholar')),
  title             TEXT NOT NULL DEFAULT 'Chart Note',
  note_ciphertext   TEXT NOT NULL,
  note_iv           TEXT NOT NULL,
  note_auth_tag     TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chart_notes_owner ON chart_notes(owner_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_chart_notes_profile ON chart_notes(vault_profile_id);
