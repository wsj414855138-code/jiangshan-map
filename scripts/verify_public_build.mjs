#!/usr/bin/env node
/*
 * Structural verification for a sanitized public build.
 * The heuristic audit checks text patterns; this script additionally parses
 * JSON and materialized snapshot bundles to ensure no prefecture collection
 * remains and no source-only data path is present.
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, "..");
const args = process.argv.slice(2);
let dist = path.join(root, "dist-public");
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === "--dist") dist = path.resolve(args[++i]);
}

const failures = [];
const checks = [];

function addCheck(name, ok, details = {}) {
  checks.push({ name, ok: Boolean(ok), ...details });
  if (!ok) failures.push(name);
}

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

function findKey(value, key, pathParts = []) {
  const hits = [];
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      hits.push(...findKey(item, key, [...pathParts, index]));
    });
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      if (k === key) hits.push([...pathParts, k]);
      hits.push(...findKey(v, key, [...pathParts, k]));
    }
  }
  return hits;
}

const files = walk(dist);
const rel = (file) => path.relative(dist, file).split(path.sep).join("/");

// A standalone GeoJSON is allowed only when it carries a machine-readable
// open-license sidecar (e.g. the CC0 1909 cross-section). Source-only
// upstream GeoJSON exports without such a sidecar must not reach the public
// build.
function hasOpenLicenseSidecar(geoFile) {
  const geoRel = rel(geoFile);
  const sidecarRel = geoRel.replace(/geojson\/[^/]+$/, "1909-license.json");
  const sidecar = path.join(dist, sidecarRel);
  if (!fs.existsSync(sidecar)) return false;
  try {
    const meta = JSON.parse(fs.readFileSync(sidecar, "utf8"));
    return /^(CC0|CC-BY|MIT|Apache|BSD|Public Domain)/i.test(meta.license || "");
  } catch {
    return false;
  }
}

addCheck(
  "no-source-atlas-directory",
  !fs.existsSync(path.join(dist, "data", "atlas")),
  { path: "data/atlas" }
);
const geojsonFiles = files.filter((file) => file.toLowerCase().endsWith(".geojson"));
const unlicensedGeoJson = geojsonFiles.filter((file) => !hasOpenLicenseSidecar(file));
addCheck(
  "no-standalone-geojson",
  unlicensedGeoJson.length === 0,
  { count: unlicensedGeoJson.length, licensed: geojsonFiles.length - unlicensedGeoJson.length }
);

const jsonFiles = files.filter((file) => file.toLowerCase().endsWith(".json"));
for (const file of jsonFiles) {
  try {
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    const hits = findKey(data, "prefectures");
    addCheck(`json-no-prefectures:${rel(file)}`, hits.length === 0, { hits });
  } catch (error) {
    addCheck(`json-parse:${rel(file)}`, false, { error: error.message });
  }
}

const snapshotBundles = files.filter((file) => {
  const r = rel(file);
  return (
    r === "js/atlas_boot.js" ||
    r === "js/atlas_snapshots.js" ||
    (r.startsWith("js/snapshots/") && r.endsWith(".js"))
  );
});

for (const file of snapshotBundles) {
  const code = fs.readFileSync(file, "utf8");
  const sandbox = { window: {}, console, JSON, Object, Array, String, Number, Boolean, Math, Date, Map, Set };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  try {
    vm.runInContext(code, sandbox, { filename: file, timeout: 30000 });
    const snapshots = sandbox.window.ATLAS_SNAPSHOTS || {};
    const bad = Object.entries(snapshots).filter(([, snap]) => {
      return snap && Object.prototype.hasOwnProperty.call(snap, "prefectures");
    });
    addCheck(`bundle-no-prefectures:${rel(file)}`, bad.length === 0, {
      snapshotCount: Object.keys(snapshots).length,
      badSnapshots: bad.map(([key]) => key),
    });
  } catch (error) {
    addCheck(`bundle-exec:${rel(file)}`, false, { error: error.message });
  }
}

const runtimeTextFiles = files.filter((file) =>
  [".js", ".html", ".mjs"].includes(path.extname(file).toLowerCase())
);
for (const file of runtimeTextFiles) {
  const content = fs.readFileSync(file, "utf8");
  const fetchRestricted = /fetch\s*\([\s\S]{0,240}?(data\/atlas|\.geojson)/i.test(content);
  addCheck(`no-restricted-fetch:${rel(file)}`, !fetchRestricted, {
    matched: fetchRestricted,
  });
}

const report = {
  dist,
  generatedAt: new Date().toISOString(),
  fileCount: files.length,
  snapshotBundleCount: snapshotBundles.length,
  jsonFileCount: jsonFiles.length,
  checkCount: checks.length,
  failureCount: failures.length,
  failures,
  checks,
};

const reportPath = path.join(dist, "public-build-verification.json");
fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(JSON.stringify({
  dist,
  fileCount: report.fileCount,
  snapshotBundleCount: report.snapshotBundleCount,
  checkCount: report.checkCount,
  failureCount: report.failureCount,
  reportPath,
}, null, 2));

if (failures.length) process.exit(1);
