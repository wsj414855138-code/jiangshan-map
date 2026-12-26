#!/usr/bin/env node
/*
 * Mark a generated static directory as a public sanitized build.
 * This does not modify the source repository's index.html or deployment
 * configuration; it only injects a build-time marker into dist-public.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, "..");
const args = process.argv.slice(2);
let dist = path.join(root, "dist-public");

for (let i = 0; i < args.length; i += 1) {
  if (args[i] === "--dist") dist = path.resolve(args[++i]);
}

const markerPath = path.join(dist, "js", "public-build-marker.js");
fs.mkdirSync(path.dirname(markerPath), { recursive: true });
fs.writeFileSync(
  markerPath,
  "/* Build-time marker for the sanitized public distribution. */\nwindow.JIANGSHAN_PUBLIC_BUILD = true;\n",
  "utf8"
);

const indexPath = path.join(dist, "index.html");
let html = fs.readFileSync(indexPath, "utf8");
if (!html.includes("public-build-marker.js")) {
  const markerTag = '<script defer src="js/public-build-marker.js?v=global-v1"></script>';
  const configTag = '<script defer src="js/deployment-config.js';
  if (!html.includes(configTag)) {
    throw new Error("Could not find deployment-config.js script tag in dist/index.html");
  }
  html = html.replace(configTag, `${markerTag}\n  ${configTag}`);
  fs.writeFileSync(indexPath, html, "utf8");
}

const infoPath = path.join(dist, "PUBLIC_BUILD_INFO.json");
const existing = fs.existsSync(infoPath)
  ? JSON.parse(fs.readFileSync(infoPath, "utf8"))
  : {};
fs.writeFileSync(
  infoPath,
  JSON.stringify(
    {
      ...existing,
      publicBuild: true,
      generatedAt: new Date().toISOString(),
      restrictedGeometryRemoved: true,
      marker: "js/public-build-marker.js",
    },
    null,
    2
  ) + "\n",
  "utf8"
);

console.log(`Public build marker injected: ${markerPath}`);
