#!/usr/bin/env bash
# Static-export (GitHub preview) build. The /api/visitors route reads
# cookies/headers per request, which output:"export" cannot emit, so
# set it aside for this build only — the preview footer calls the
# production endpoint cross-origin instead. Always restored on exit.
set -u
cd "$(dirname "$0")/.."
BAK=".visitors-route-bak"
restore() {
  if [ -d "$BAK" ] && [ ! -d app/api/visitors ]; then
    mv "$BAK" app/api/visitors
  fi
}
trap restore EXIT
rm -rf "$BAK"
mv app/api/visitors "$BAK"
NEXT_OUTPUT_MODE=export npx next build
