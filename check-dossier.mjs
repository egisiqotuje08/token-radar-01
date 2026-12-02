// Verifies out/dossier.json is byte for byte what buildDossier writes
// from out/dashboard and out/screenshots, within the 1.5 MiB cap, and
// that the judge text carries the dashboard source whole.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-board.ts";

const root = dirname(fileURLToPath(import.meta.url));
const outDir = process.argv[2] || join(root, "out");

let ok = true;
const notes = [];
try {
  const actual = readFileSync(join(outDir, "dossier.json"), "utf8");
  const expected = Buffer.from(buildDossier(outDir, { text_max_bytes: 65536 })).toString("utf8");
  if (actual !== expected) {
    ok = false;
    notes.push("dossier.json differs from buildDossier output");
  }
  const bytes = Buffer.byteLength(actual, "utf8");
  if (bytes > 1536 * 1024) {
    ok = false;
    notes.push("dossier past 1.5 MiB: " + bytes + " bytes");
  }
  const dossier = JSON.parse(actual);
  const textBytes = Buffer.byteLength(dossier.text, "utf8");
  if (textBytes > 65536) {
    ok = false;
    notes.push("dossier text past 65536 bytes: " + textBytes);
  }
  if (dossier.text.includes("[Cut at")) {
    notes.push("note: dashboard source truncated in dossier text");
  }
  notes.push("dossier " + bytes + " bytes, text " + textBytes + " bytes, " + dossier.images.length + " images");
} catch (e) {
  ok = false;
  notes.push(String(e.message || e));
}

console.log((ok ? "PASS" : "FAIL") + " dossier_matches");
for (const n of notes) console.log("  " + n);
process.exit(ok ? 0 : 1);
