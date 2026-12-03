#!/usr/bin/env bash
# Prepara il pacchetto per l'hosting Seeweb (Plesk + Passenger).
# Va eseguito su Linux x64: le parti native di sharp e libsql sono specifiche del sistema.
# Compila in una copia pulita con node_modules "piatto" (node-linker=hoisted) e senza collegamenti
# simbolici, perché l'estrazione dal File Manager di Plesk potrebbe non conservarli.
# Uso: bash scripts/seeweb/pack.sh   ->   dist/teleconsys-seeweb-<commit>.zip
set -euo pipefail
REPO="$(cd "$(dirname "$0")/../.." && pwd)"
COMMIT="$(git -C "$REPO" rev-parse --short HEAD)"

if [ "$(uname -s)-$(uname -m)" != "Linux-x86_64" ]; then
  echo "Questo pacchetto va preparato su Linux x86_64 (ora: $(uname -s)-$(uname -m))." >&2
  exit 1
fi

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
git -C "$REPO" archive HEAD | tar -x -C "$WORK/"
cd "$WORK"
pnpm install --frozen-lockfile --config.node-linker=hoisted
NEXT_OUTPUT=standalone PAYLOAD_SECRET=solo-compilazione DATABASE_URL=file:/tmp/compilazione.db SITE_PRIVATE=1 pnpm build

OUT="$WORK/pacchetto"
cp -rL .next/standalone "$OUT"
cp -r .next/static "$OUT/.next/static"
mkdir -p "$OUT/public" && cp -r public/. "$OUT/public/"
cp scripts/seeweb/app.cjs "$OUT/app.cjs"
# Contenuti e script di migrazione non servono sul server
rm -rf "$OUT/data" "$OUT/scripts" "$OUT/railway.json" "$OUT/AGENTS.md"

mkdir -p "$REPO/dist"
NAME="teleconsys-seeweb-$COMMIT.zip"
rm -f "$REPO/dist/$NAME"
(cd "$OUT" && zip -qr "$REPO/dist/$NAME" .)
echo "Pacchetto pronto: dist/$NAME ($(du -h "$REPO/dist/$NAME" | cut -f1))"
