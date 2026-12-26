# Global History v1 — Derivation & Change Log

This document records what this branch changes relative to the upstream
project [`DeanChensj/jiangshan-map`](https://github.com/DeanChensj/jiangshan-map),
which files are new, what third-party material each reused, and where the
license boundary sits. It complements `GLOBAL_V1_NOTICE.md` (attribution)
and `DEPLOYMENT_COMPLIANCE.md` (distribution gate).

## 1. Upstream baseline

- Branch: `feat/global-history-v1`
- Baseline commit: `upstream/main` `466f1df`
- Upstream license: GPL-3.0 (see `LICENSE`). Upstream copyright, license
  text, source attribution, and upstream links are kept unchanged and must
  remain intact in any fork, mirror, or public deployment.
- This branch is an **unofficial derivative experiment**; it is not affiliated
  with, endorsed by, or officially maintained by upstream.

## 2. Modified upstream files

| File | Change |
|---|---|
| `index.html` | Added the original visual stylesheet and deployment/UI-copy scripts; added the world-history entry; added the CHGIS compliance note and a visible derivative attribution aside; restricted prefecture layer defaults to off. |
| `js/app.js` | The `?hover=` deep link auto-opens the prefecture layer only when restricted layers are explicitly allowed; public/default configuration never opens it. |
| `.gitignore` | Added `/dist-public/` (sanitized build output, never committed) and `/data/historical-alternatives/raw/` (downloaded source archives). |

No upstream artwork, map imagery, terrain tiles, or proprietary prose were
copied into the new files.

## 3. New files added by this branch

### Original implementation (GPL-3.0 code)

| Path | Purpose |
|---|---|
| `assets/global-history.css` | Original visual layer: cards, filters, world-history page, attribution bar, mobile layout. Does not copy upstream artwork. |
| `js/deployment-config.js` | Local vs. public-build restricted-layer switch and compliance notice. |
| `js/global-ui-copy.js` | Bilingual copy overlay for newly added controls; leaves upstream translations untouched. |
| `js/world-history.js` | Dependency-free world-history comparison renderer: bilingual copy, period filter, search, empty/error states, source/license metadata rendering. |
| `world-history.html` | Standalone world-history comparison page. |
| `js/historical-alt-layer.js` | CC0 1909 cross-section layer controller; timeline-gated availability and source/limitation notices. |
| `js/historical-alt-1909-data.js` | Generated runtime geometry for the 1909 CC0 cross-section (see source note below). |
| `data/historical-alternatives/geojson/prefectures-1909-v1.geojson` | CC0 1909 Qing prefecture polygons, WGS84. |
| `data/historical-alternatives/1909-license.json` | Machine-readable license sidecar for the CC0 dataset. |
| `data/world-history/seed.json` | Seven draft comparison entries with source, license, translation, and historian-review status. |
| `data/world-history/README.md` | Seed-data schema and publication rules. |
| `i18n/global-v1-copy.csv` | New UI copy keys; English draft, Japanese/Korean placeholders reserved. |
| `scripts/audit_public_distribution.mjs` | Public-distribution compliance audit. |
| `scripts/build_public_site.sh` | Builds the sanitized `dist-public` candidate. |
| `scripts/sanitize_public_snapshots.mjs` | Strips prefecture geometry from runtime bundles in the public candidate. |
| `scripts/finalize_public_build.mjs` | Injects the public-build marker and metadata. |
| `scripts/verify_public_build.mjs` | Structural verification of the public bundle. |
| `scripts/build_virtual_shanghai_1909.py` | Converts the CC0 1909 shapefile to WGS84 GeoJSON/runtime JS. |
| `.github/workflows/deploy-global-v1.yml` | Manual GitHub Pages workflow: audit → sanitized build → verify → deploy. |
| `vercel.json`, `netlify.toml` | Static hosting configuration (not activated by default). |
| `GLOBAL_V1_NOTICE.md` | Attribution and non-official notice. |
| `DEPLOYMENT_COMPLIANCE.md` | Data-license inventory, gate, and deployment options. |
| `DERIVATION_CHANGELOG.md` | This file. |

## 4. Third-party material reused and its license

| Material | Source | License / condition | Reuse boundary |
|---|---|---|---|
| Upstream code, scripts, project-authored polity/region/settlement data | `DeanChensj/jiangshan-map` | GPL-3.0 | Derivative remains GPL-3.0; preserve `LICENSE`, upstream links, and attribution. |
| Polity outlines baseline | `aourednik/historical-basemaps` | GPL-3.0, hand-redrawn by upstream | Kept under upstream attribution; not altered by this branch. |
| 1909 Qing prefecture polygons | Virtual Shanghai / ENP-China, *Prefectures in 1909 Qing China (boundaries)* | CC0 1.0 (commercial use, redistribution, derivatives permitted; attribution optional, courtesy attribution requested) | Single 1909 cross-section only; no name attributes in V1; must not be extrapolated to other dynasties. Sidecar: `data/historical-alternatives/1909-license.json`. |
| Ancient Chinese primary texts | Wikisource links (public-domain editions) | Public domain | Referenced as short citations/source links only; verify edition and URL before publication. |
| Modern factual references (Wikipedia reference pages) | Reference only | CC BY-SA 4.0; no article prose copied | Used as factual leads; summaries in `seed.json` are original draft text. |
| Terrain hillshade, rivers, modern provinces, audio | Upstream upstream data notices | Per upstream `README.md` Data Sources & License table | Unchanged; re-review before any commercial production use. |

## 5. Restricted material that must NOT enter the public build

- CHGIS V6 / Robert M. Hartwell-derived prefecture (郡/州/府) boundaries:
  academic, non-commercial use only; **no redistribution**; not covered by
  GPL-3.0. The source directory `data/atlas/` and generated prefecture
  geometry in runtime bundles remain in the local academic tree only. The
  sanitized `dist-public` build excludes both, and the prefecture checkbox is
  disabled there; a URL override cannot restore it.
- CBDB-derived rows: CC BY-NC-SA 4.0; do not embed in a closed commercial package.
- DataV/Amap-derived tiles or boundaries: confirm current production terms
  before public release.
- Tan Qixiang *Historical Atlas of China* images/data: none are included; do
  not scan or import.

## 6. Content status

World-history seed entries are `draft`: English summaries are machine
translations pending native-speaker review, and historian review is `pending`.
Disputed dates, boundaries, names, and causal claims must be marked
disputed rather than presented as settled facts.

## 7. Provenance trail for future edits

When adding new content or assets to this branch:

1. Record the source, license, access date, and reuse boundary in the entry
   metadata (or a sidecar `*.json`), following `data/world-history/README.md`.
2. Keep upstream copyright and attribution visible; do not remove upstream
   repository links.
3. Re-run `bash scripts/build_public_site.sh` and confirm the audit returns
   0 blockers before publishing any public artifact.
4. Do not commit `/dist-public/`, `/data/historical-alternatives/raw/`, or any
   restricted prefecture source geometry.
