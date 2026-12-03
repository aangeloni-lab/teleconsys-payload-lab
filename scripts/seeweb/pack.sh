#!/usr/bin/env bash
# Prepara il pacchetto per l'hosting Seeweb (Plesk + Passenger).
# Va eseguito su Linux x64: le parti native di sharp e libsql sono specifiche del sistema.
# Uso: bash scripts/seeweb/pack.sh   ->   dist/teleconsys-seeweb-<commit>.tar.gz
set -euo pipefail
cd "$(dirname "$0")/../.."

if [ "$(uname -s)-$(uname -m)" != "Linux-x86_64" ]; then
  echo "Questo pacchetto va preparato su Linux x86_64 (ora: $(uname -s)-$(uname -m))." >&2
  exit 1
fi

rm -rf .next
NEXT_OUTPUT=standalone PAYLOAD_SECRET=solo-compilazione DATABASE_URL=file:/tmp/compilazione.db SITE_PRIVATE=1 pnpm build

OUT=.next/standalone
cp -r .next/static "$OUT/.next/static"
cp -r public "$OUT/public"
cp scripts/seeweb/app.cjs "$OUT/app.cjs"
# Contenuti e script di migrazione non servono sul server
rm -rf "$OUT/data" "$OUT/scripts" "$OUT/railway.json" "$OUT/AGENTS.md"

mkdir -p dist
NAME="teleconsys-seeweb-$(git rev-parse --short HEAD).tar.gz"
tar -czf "dist/$NAME" -C "$OUT" .
echo "Pacchetto pronto: dist/$NAME ($(du -h "dist/$NAME" | cut -f1))"
