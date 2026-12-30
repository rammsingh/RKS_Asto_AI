#!/usr/bin/env bash
# RKS Astro v3.1 — Encrypted PostgreSQL Backup & Restore Drill (Matrix item `o6`)
# Run on Docker host or Mumbai VPS (never commit resulting *.dump / *.age files).
set -euo pipefail

DB_URL="${DATABASE_URL:-postgres://postgres:postgres@localhost:5432/rks_astro}"
BACKUP_DIR="${BACKUP_DIR:-./tmp/db-backups}"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
DUMP_FILE="${BACKUP_DIR}/rks_astro_${TIMESTAMP}.dump"
ENC_FILE="${DUMP_FILE}.age"

mkdir -p "${BACKUP_DIR}"
echo "[1/4] Creating compressed PostgreSQL dump..."
pg_dump "${DB_URL}" --format=custom --no-owner --file="${DUMP_FILE}"

if command -v age >/dev/null 2>&1 && [[ -n "${BACKUP_AGE_RECIPIENT:-}" ]]; then
  echo "[2/4] Encrypting dump with age..."
  age -r "${BACKUP_AGE_RECIPIENT}" -o "${ENC_FILE}" "${DUMP_FILE}"
  rm -f "${DUMP_FILE}"
  echo "[3/4] Encrypted backup created: ${ENC_FILE}"
else
  echo "[2/4] age or BACKUP_AGE_RECIPIENT not set — skipping encryption (dev drill only)."
  echo "[3/4] Unencrypted dev dump created: ${DUMP_FILE}"
fi

echo "[4/4] Drill complete. To verify restore on staging:"
echo "  pg_restore --clean --if-exists --no-owner -d \"\$STAGING_DATABASE_URL\" <dump_file>"
