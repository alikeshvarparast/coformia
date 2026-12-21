#!/usr/bin/env bash
# Assemble a public-only dist/ tree for a future nginx document-root switch.
# Does not change the current compose bind-mount of the repo root.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DIST="${ROOT}/dist"

cd "$ROOT"
node scripts/assemble-html.mjs

rm -rf "$DIST"
mkdir -p "$DIST"

copy_file() {
  local rel="$1"
  if [[ -f "${ROOT}/${rel}" ]]; then
    mkdir -p "${DIST}/$(dirname "$rel")"
    cp -a "${ROOT}/${rel}" "${DIST}/${rel}"
  fi
}

copy_dir() {
  local rel="$1"
  if [[ -d "${ROOT}/${rel}" ]]; then
    mkdir -p "${DIST}/${rel}"
    cp -a "${ROOT}/${rel}/." "${DIST}/${rel}/"
  fi
}

for rel in \
  index.html about.html formulane.html qualane.html countin.html \
  404.html privacy.html security.html workbench.html coformia-reel.html \
  robots.txt sitemap.xml llms.txt favicon.svg \
  theme.css marketing.css prose.css home.css fit.css \
  site.js ambient.js nav.js home.js fit.js contact-form.js analytics.js \
  workbench.js workbench.css
do
  copy_file "$rel"
done

copy_dir images
copy_dir fonts
copy_dir insights
copy_dir formulane

# Drop any accidental non-public leftovers.
find "$DIST" \( -name '.*' -o -name '*.md' -o -name 'package.json' -o -name 'package-lock.json' \) -delete

echo "built ${DIST}"
