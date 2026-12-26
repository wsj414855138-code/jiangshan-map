#!/usr/bin/env node
/*
 * Public-distribution compliance gate for the Global History derivative.
 *
 * This is a heuristic scanner, not legal advice. It checks whether known
 * restricted data, source GeoJSON, runtime bundles, dynamic requests, or cache
 * references are present in a candidate build.
 *
 * Run against the source tree for the local academic version, or against
 * dist-public for a release candidate:
 *   node scripts/audit_public_distribution.mjs --root dist-public --strict --json
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const defaultRoot = path.resolve(scriptDir, "..");
const argv = process.argv.slice(2);

let root = defaultRoot;
for (let i = 0; i < argv.length; i += 1) {
  if (argv[i] === "--root") root = path.resolve(argv[++i]);
}

const args = new Set(argv);
const strict = args.has("--strict");
const json = args.has("--json");
const allowRestricted = process.env.GH_ALLOW_RESTRICTED_DATA === "1";

const skipDirs = new Set([".git", "node_modules", "dist-public", ".tmp-chrome-profile", ".tmp-chrome-debug"]);
const textExt = new Set([
  ".js", ".mjs", ".json", ".geojson", ".html", ".md", ".csv", ".txt", ".css", ".svg",
]);

const findings = [];
const notices = [];
let scannedFiles = 0;

function add(severity, id, file, message, action) {
  findings.push({
    severity,
    id,
    file: path.relative(root, file) || ".",
    message,
    action,
  });
}

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!skipDirs.has(entry.name)) walk(full);
    } else if (textExt.has(path.extname(entry.name).toLowerCase())) {
      scannedFiles += 1;
      scanFile(full);
    }
  }
}

const reported = new Set();

function readJsonIfExists(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

function licensedGeometrySidecar(file) {
  const dir = path.dirname(file);
  const candidates = [
    path.join(dir, "1909-license.json"),
    path.join(dir, "..", "1909-license.json"),
    path.join(dir, `${path.basename(file)}.license.json`),
  ];
  for (const candidate of candidates) {
    const metadata = readJsonIfExists(candidate);
    if (
      metadata &&
      /^CC0-1\.0$/i.test(String(metadata.license || "")) &&
      metadata.redistribution === true &&
      metadata.commercialUse === true
    ) {
      return { metadata, licenseFile: candidate };
    }
  }
  return null;
}

function hasExplicitOpenRuntimeLicense(content) {
  return (
    /open-data-license:\s*CC0-1\.0/i.test(content) &&
    /redistribution:\s*allowed/i.test(content)
  );
}

function reportOnce(key, severity, id, file, message, action) {
  if (reported.has(key)) return;
  reported.add(key);
  add(severity, id, file, message, action);
}

function scanFile(file) {
  let content;
  try {
    content = fs.readFileSync(file, "utf8");
  } catch {
    return;
  }

  const rel = path.relative(root, file).split(path.sep).join("/");
  const isAtlasSource =
    rel.startsWith("data/atlas/") && /\.(geojson|json)$/i.test(file);
  const isGeoJson = /\.geojson$/i.test(file);
  const isSnapshotBundle =
    rel === "js/atlas_boot.js" ||
    rel === "js/atlas_snapshots.js" ||
    (rel.startsWith("js/snapshots/") && rel.endsWith(".js"));
  const isRuntimeText =
    rel.startsWith("js/") ||
    rel.startsWith("data/") ||
    rel === "index.html";

  if (isAtlasSource) {
    reportOnce(
      "chgis-source-data",
      "blocker",
      "chgis-source-data",
      path.join(root, "data", "atlas"),
      "The atlas source directory contains GeoJSON snapshots. The upstream provenance note says prefecture boundaries are derived from CHGIS/Hartwell and are academic/non-commercial, no redistribution.",
      "Do not publish this directory. Obtain a commercial/redistribution license or replace the layer with permitted data."
    );
  }

  const openGeometry = isGeoJson ? licensedGeometrySidecar(file) : null;
  if (openGeometry) {
    notices.push({
      id: "licensed-open-geometry",
      file: rel,
      license: openGeometry.metadata.license,
      licenseFile: path.relative(root, openGeometry.licenseFile),
      message: "Geometry has a machine-readable CC0 redistribution sidecar.",
    });
  }

  if (
    isGeoJson &&
    !isAtlasSource &&
    !openGeometry &&
    /"coordinates"\s*:/.test(content)
  ) {
    add(
      "blocker",
      "geojson-geometry-file",
      file,
      "A GeoJSON geometry file outside the known atlas source directory is present in the public candidate. Confirm its license and redistribution rights before publishing.",
      "Remove source-only GeoJSON from the public build or obtain written redistribution permission."
    );
  }

  if (isSnapshotBundle && /\bprefectures\b/.test(content)) {
    reportOnce(
      "generated-prefecture-bundle",
      "blocker",
      "generated-prefecture-bundle",
      path.join(root, "js"),
      "A runtime snapshot bundle still contains CHGIS/Hartwell-derived prefecture data or its decoder. Hiding the layer in the UI does not remove the data from the public site.",
      "Run scripts/sanitize_public_snapshots.mjs to remove the restricted collection, or obtain the required redistribution rights."
    );
  }

  // A JSON/GeoJSON payload that combines a prefecture collection with actual
  // coordinates is a direct geometry leak, even if it is not under data/atlas.
  const explicitOpenRuntimeGeometry =
    isRuntimeText && hasExplicitOpenRuntimeLicense(content);
  if (
    !isAtlasSource &&
    /\bprefectures\b/.test(content) &&
    /"coordinates"\s*:/.test(content) &&
    !isSnapshotBundle &&
    !explicitOpenRuntimeGeometry
  ) {
    add(
      "blocker",
      "prefecture-geometry-payload",
      file,
      "The file contains a prefecture-related payload and coordinate geometry.",
      "Remove the restricted geometry or obtain redistribution permission."
    );
  }

  if (
    isRuntimeText &&
    /fetch\s*\([\s\S]{0,240}?(data\/atlas|\.geojson)/i.test(content)
  ) {
    add(
      "blocker",
      "runtime-atlas-fetch",
      file,
      "Runtime code fetches atlas source data or GeoJSON. A static public build must not request restricted source files.",
      "Remove the fetch, point it to a permitted data endpoint, or include only licensed runtime data."
    );
  }

  if (
    /caches\.open\s*\(/.test(content) &&
    /(data\/atlas|\.geojson|prefectures)/i.test(content)
  ) {
    add(
      "blocker",
      "cache-restricted-data",
      file,
      "A cache implementation may store restricted atlas data. Verify cache keys and remove restricted responses from the public build.",
      "Disable caching of restricted geometry or use a sanitized public dataset."
    );
  }

  const isRuntimeCode = rel.startsWith("js/") || rel === "index.html";
  if (
    isRuntimeCode &&
    /https?:\/\/[^\s"']*(?:datav|amap|gaode|restapi\.amap)[^\s"']*/i.test(content)
  ) {
    add(
      "warning",
      "external-map-service",
      file,
      "A DataV/Amap/Gaode endpoint appears in runtime code. Verify current terms, attribution, quota, and production/commercial use before deployment.",
      "Replace with a permitted tile/geocoding provider or obtain written authorization."
    );
  }

  if (
    isRuntimeText &&
    !rel.endsWith("js/deployment-config.js") &&
    /\bCBDB\b|China Biographical Database/i.test(content)
  ) {
    add(
      "warning",
      "cbdb-data",
      file,
      "CBDB-related content may be CC BY-NC-SA 4.0. Non-commercial and share-alike terms may not fit a commercial SaaS or closed derivative.",
      "Verify the exact dataset and license; do not bundle CBDB rows in a commercial public build without permission."
    );
  }
}

walk(root);

const blockers = findings.filter((item) => item.severity === "blocker");
const warnings = findings.filter((item) => item.severity === "warning");

const report = {
  root,
  scannedFiles,
  strict,
  allowRestricted,
  blockerCount: blockers.length,
  warningCount: warnings.length,
  noticeCount: notices.length,
  findings,
  notices,
};

if (json) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`Public distribution audit: ${blockers.length} blocker(s), ${warnings.length} warning(s), ${scannedFiles} text files scanned`);
  for (const item of findings) {
    console.log(`\n[${item.severity.toUpperCase()}] ${item.id} — ${item.file}`);
    console.log(`  ${item.message}`);
    console.log(`  Action: ${item.action}`);
  }
  for (const item of notices) {
    console.log(`\n[NOTICE] ${item.id} — ${item.file}: ${item.message}`);
  }
}

if (strict && blockers.length > 0 && !allowRestricted) {
  console.error("\nDeployment blocked. Set GH_ALLOW_RESTRICTED_DATA=1 only after legal review and explicit authorization.");
  process.exit(1);
}

if (strict && blockers.length > 0 && allowRestricted) {
  console.warn("\nGH_ALLOW_RESTRICTED_DATA=1 is set. This bypasses the automated gate only; it does not grant a license.");
}
