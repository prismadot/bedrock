#!/usr/bin/env bash
#
# Export a Sanity dataset to data/backups/{dataset}-{timestamp}.tar.gz.
#
# Usage:
#   bash scripts/sanity/backup.sh <dataset>
#
# Examples:
#   bash scripts/sanity/backup.sh staging
#   bash scripts/sanity/backup.sh production
#
# Auth:
#   - By default uses the Sanity CLI's existing auth (whoever ran `sanity login`)
#   - To use a specific token instead, set SANITY_API_WRITE_TOKEN=<token> in the
#     repo-root .env.local (useful for CI or for separating roles)

set -euo pipefail

DATASET="${1:?usage: backup.sh <dataset>}"

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
ENV_FILE="$ROOT/.env.local"

# Optional: read token from .env.local if present
TOKEN=""
if [[ -f "$ENV_FILE" ]]; then
  TOKEN=$(grep '^SANITY_API_WRITE_TOKEN=' "$ENV_FILE" 2>/dev/null | head -1 | cut -d= -f2- || true)
fi

TS=$(date -u +%Y-%m-%d-%H%M%S)
OUT="$ROOT/data/backups/${DATASET}-${TS}.tar.gz"

mkdir -p "$ROOT/data/backups"

cd "$ROOT/studio"
if [[ -n "$TOKEN" ]]; then
  echo "Using SANITY_API_WRITE_TOKEN from $ENV_FILE"
  SANITY_AUTH_TOKEN="$TOKEN" npx sanity dataset export "$DATASET" "$OUT"
else
  echo "Using existing Sanity CLI auth (no token in .env.local)"
  npx sanity dataset export "$DATASET" "$OUT"
fi

echo
echo "Backup saved: $OUT"
