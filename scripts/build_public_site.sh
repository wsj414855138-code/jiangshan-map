#!/usr/bin/env bash
# Build a static public-site candidate without copying source-only data,
# tests, scripts, skills, or repository metadata. The generated js bundle is
# still audited because it may embed CHGIS-derived prefecture geometry.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST="$ROOT/dist-public"
ALLOW_RESTRICTED=0

for arg in "$@"; do
  if [[ "$arg" == "--allow-restricted" ]]; then
    ALLOW_RESTRICTED=1
  fi
done

rm -rf "$DIST"
mkdir -p "$DIST"

# Root-level static files (HTML, LICENSE, README, favicons, etc.).
find "$ROOT" -maxdepth 1 -type f -print0 | while IFS= read -r -d '' file; do
  cp "$file" "$DIST/"
done

# Runtime directories. Do not copy the full data/ directory: source GeoJSON
# and other non-runtime datasets are not needed by the static page and may
# carry stricter redistribution terms.
for dir in assets css i18n js topics workers; do
  if [[ -d "$ROOT/$dir" ]]; then
    cp -R "$ROOT/$dir" "$DIST/$dir"
  fi
done

# The new world-history module uses this small open-status seed dataset.
mkdir -p "$DIST/data/world-history"
cp "$ROOT/data/world-history/seed.json" "$DIST/data/world-history/seed.json"
cp "$ROOT/data/world-history/README.md" "$DIST/data/world-history/README.md"

# The CC0 1909 cross-section geometry is bundled into a runtime JS file above,
# but its open-license sidecar and source GeoJSON attribution are copied too so
# the public artifact keeps the provenance and courtesy attribution record.
mkdir -p "$DIST/data/historical-alternatives/geojson"
cp "$ROOT/data/historical-alternatives/1909-license.json" "$DIST/data/historical-alternatives/1909-license.json"
cp "$ROOT/data/historical-alternatives/geojson/prefectures-1909-v1.geojson" "$DIST/data/historical-alternatives/geojson/prefectures-1909-v1.geojson"

# Defense in depth: source-only GeoJSON and standalone GeoJSON exports are
# never copied into the public candidate. The sanitizer below also removes
# prefecture geometry from lazy-loaded runtime bundles.
rm -rf "$DIST/data/atlas" "$DIST/geojson"

node "$ROOT/scripts/sanitize_public_snapshots.mjs" --root "$ROOT" --dist "$DIST"
node "$ROOT/scripts/finalize_public_build.mjs" --dist "$DIST"

touch "$DIST/.nojekyll"

if [[ "$ALLOW_RESTRICTED" -eq 1 ]]; then
  GH_ALLOW_RESTRICTED_DATA=1 node "$ROOT/scripts/audit_public_distribution.mjs" --root "$DIST" --strict --json
else
  node "$ROOT/scripts/audit_public_distribution.mjs" --root "$DIST" --strict --json
fi

node "$ROOT/scripts/verify_public_build.mjs" --dist "$DIST"

echo "Public build ready: $DIST"
