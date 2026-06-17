#!/usr/bin/env bash
#
# Import a Sanity dataset backup tarball into a target dataset.
#
# Usage:
#   bash scripts/sanity/restore.sh <dataset> <backup-file> [...sanity-cli-flags]
#
# Examples:
#   bash scripts/sanity/restore.sh production data/backups/staging-2026-05-16-013210.tar.gz
#   bash scripts/sanity/restore.sh production data/backups/staging-2026-05-16-013210.tar.gz --replace
#
# Common flags forwarded to sanity CLI:
#   --missing                Skip docs whose _id already exists in target (safest, default)
#   --replace                Overwrite docs whose _id already exists in target
#   --allow-failing-assets   Continue on individual asset upload failures
#
# Auth:
#   - By default uses the Sanity CLI's existing auth (whoever ran `sanity login`)
#   - To use a specific token instead, set SANITY_API_WRITE_TOKEN=<token> in the
#     repo-root .env.local (useful for CI or for separating roles)

set -euo pipefail

DATASET="${1:?usage: restore.sh <dataset> <backup-file> [...flags]}"
FILE="${2:?usage: restore.sh <dataset> <backup-file> [...flags]}"
shift 2

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
ENV_FILE="$ROOT/.env.local"

# Optional: read token from .env.local if present
TOKEN=""
if [[ -f "$ENV_FILE" ]]; then
  TOKEN=$(grep '^SANITY_API_WRITE_TOKEN=' "$ENV_FILE" 2>/dev/null | head -1 | cut -d= -f2- || true)
fi

# Resolve a relative file path against the repo root so callers can pass
# `data/backups/foo.tar.gz` from anywhere.
if [[ "$FILE" != /* ]]; then
  FILE="$ROOT/$FILE"
fi

if [[ ! -f "$FILE" ]]; then
  echo "error: backup file not found: $FILE" >&2
  exit 1
fi

# Pick a default flag if the caller didn't pass --missing or --replace.
HAS_MODE_FLAG=0
for arg in "$@"; do
  if [[ "$arg" == "--missing" || "$arg" == "--replace" ]]; then
    HAS_MODE_FLAG=1
    break
  fi
done
if [[ $HAS_MODE_FLAG -eq 0 ]]; then
  set -- "--missing" "$@"
fi

cd "$ROOT/studio"
if [[ -n "$TOKEN" ]]; then
  echo "Using SANITY_API_WRITE_TOKEN from $ENV_FILE"
  SANITY_AUTH_TOKEN="$TOKEN" npx sanity dataset import "$FILE" "$DATASET" "$@"
else
  echo "Using existing Sanity CLI auth (no token in .env.local)"
  npx sanity dataset import "$FILE" "$DATASET" "$@"
fi
