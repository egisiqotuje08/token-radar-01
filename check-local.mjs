// Local mirror of the make.fun gate for token-radar-01: runs the entry
// twice, then checks the seven gate rows plus determinism and the in-page
// integrity strip. Usage: node check-local.mjs [snapshot.json]

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-board.ts";

const root = dirname(fileURLToPath(import.meta.url));
const kitSnapshot = join(
  root, "..", "..", "kits", "token-radar-01", "token-radar-01-kit", "input", "snapshot.json"
);
const snapshotPath = process.argv[2] || (existsSync(kitSnapshot) ? kitSnapshot : "/input/snapshot.json");
const snapshot = JSON.parse(readFileSync(snapshotPath, "utf8"));
const outDir = join(root, "out");
const outDir2 = join(root, "out-check2");

const results = [];
function check(name, ok, detail) {
  results.push({ name, ok, detail: detail || "" });
}

function runEntry(out) {
  execFileSync(process.execPath, [join(root, "main.ts"), "--input", snapshotPath], {
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: out },
    stdio: "pipe",
  });
}

function listFiles(dir, prefix = "", acc = []) {
  for (const name of readdirSync(dir).sort()) {
    const abs = join(dir, name);
    const rel = prefix ? prefix + "/" + name : name;
    if (statSync(abs).isDirectory()) listFiles(abs, rel, acc);
    else acc.push(rel);
  }
  return acc;
}

function sameBytes(a, b) {
  return readFileSync(a).equals(readFileSync(b));
}

// 1. determinism: two runs, same bytes everywhere
let detOk = true;
let detDetail = "";
try {
  runEntry(outDir);
  runEntry(outDir2);
  const filesA = listFiles(outDir);
  const filesB = listFiles(outDir2);
  if (filesA.join("|") !== filesB.join("|")) {
    detOk = false;
    detDetail = "file lists differ";
  } else {
    for (const rel of filesA) {
      if (!sameBytes(join(outDir, rel), join(outDir2, rel))) {
        detOk = false;
        detDetail = rel + " differs";
        break;
      }
    }
  }
} catch (e) {
  detOk = false;
  detDetail = String(e.stderr || e.message || e).slice(0, 200);
}
check("determinism", detOk, detDetail);

// 2. dashboard_files
const dashDir = join(outDir, "dashboard");
const dashFiles = existsSync(dashDir) ? listFiles(dashDir) : [];
let dashOk = true;
let dashDetail = "";
const dashBytes = dashFiles.reduce((n, f) => n + statSync(join(dashDir, f)).size, 0);
if (!dashFiles.includes("index.html")) { dashOk = false; dashDetail = "index.html missing"; }
if (!dashFiles.some((f) => f.endsWith(".css"))) { dashOk = false; dashDetail = "no .css file"; }
if (!dashFiles.some((f) => f.endsWith(".js"))) { dashOk = false; dashDetail = "no .js file"; }
if (dashFiles.length > 400 || dashBytes > 4 * 1024 * 1024) { dashOk = false; dashDetail = "file/byte cap"; }
for (const f of dashFiles) {
  const text = readFileSync(join(dashDir, f), "utf8");
  if (f.endsWith(".html") && /(?:href|src|action)\s*=\s*["']https?:/i.test(text)) { dashOk = false; dashDetail = f + " names a network address"; }
  if (f.endsWith(".css") && /https?:\/\//.test(text)) { dashOk = false; dashDetail = f + " names a network address"; }
  if (f.endsWith(".js") && /(?:import|export\s+[^"']*from|require\s*\(|import\s*\()\s*["']https?:/.test(text)) { dashOk = false; dashDetail = f + " names a network address"; }
}
check("dashboard_files", dashOk, dashDetail);

// board-based checks share one parse
let board = null;
try {
  board = JSON.parse(readFileSync(join(outDir, "board.json"), "utf8"));
} catch { /* handled below */ }
const rows = board && Array.isArray(board.rows) ? board.rows : [];
const snapSlugs = new Set(snapshot.protocols.map((p) => p.slug));

// 3. board_file
let boardOk = rows.length >= 100 && rows.length <= 4000;
let boardDetail = boardOk ? "" : "row count " + rows.length;
const seen = new Set();
for (const r of rows) {
  if (!snapSlugs.has(r.slug)) { boardOk = false; boardDetail = "invented slug " + r.slug; break; }
  if (seen.has(r.slug)) { boardOk = false; boardDetail = "duplicate slug " + r.slug; break; }
  seen.add(r.slug);
  if (!r.name || !Number.isInteger(r.rank) || r.rank < 1) { boardOk = false; boardDetail = "bad row " + r.slug; break; }
  if (!Number.isInteger(r.implied_value_usd) || r.implied_value_usd < 1 || r.implied_value_usd > 1e14) { boardOk = false; boardDetail = "bad implied " + r.slug; break; }
}
if (boardOk && rows.length > 1 && rows.every((r) => r.implied_value_usd === rows[0].implied_value_usd)) {
  boardOk = false; boardDetail = "all implied values equal";
}
check("board_file", boardOk, boardDetail);

// 4. sorted_by_value
const byRank = rows.slice().sort((a, b) => a.rank - b.rank);
const sortedOk =
  byRank.every((r, i) => r.rank === i + 1) &&
  byRank.every((r, i) => i === 0 || byRank[i - 1].implied_value_usd >= r.implied_value_usd);
check("sorted_by_value", sortedOk, sortedOk ? "" : "ranks or order broken");

// 5. coverage
const missing = snapshot.watchlist.filter((s) => !seen.has(s));
check("coverage", missing.length === 0, missing.length ? "missing " + missing.slice(0, 3).join(",") : "");

// 6. farm_steps
let farmOk = true;
let farmDetail = "";
for (const r of rows) {
  const steps = r.farm_steps || [];
  if (steps.length < 3 || steps.length > 12) { farmOk = false; farmDetail = r.slug + " step count"; break; }
  for (const s of steps) {
    const len = String(s).trim().length;
    if (len < 20 || len > 600) { farmOk = false; farmDetail = r.slug + " step length " + len; break; }
  }
  if (!farmOk) break;
}
check("farm_steps", farmOk, farmDetail);

// 7. screenshots
function shotSize(buf) {
  if (buf.length >= 24 && buf[0] === 0x89 && buf.toString("ascii", 12, 16) === "IHDR") {
    return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
  }
  if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let pos = 2;
    while (pos + 4 <= buf.length) {
      const marker = buf[pos + 1];
      if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
        return [buf.readUInt16BE(pos + 7), buf.readUInt16BE(pos + 5)];
      }
      pos += 2 + buf.readUInt16BE(pos + 2);
    }
  }
  return null;
}
const shotDir = join(outDir, "screenshots");
const shots = existsSync(shotDir) ? readdirSync(shotDir).filter((n) => !n.startsWith(".")) : [];
let shotOk = shots.length >= 3 && shots.length <= 4;
let shotDetail = shotOk ? "" : "count " + shots.length;
for (const name of shots) {
  const buf = readFileSync(join(shotDir, name));
  const size = shotSize(buf);
  if (buf.length > 512 * 1024 || !size || Math.max(...size) > 1440 || Math.min(...size) < 800) {
    shotOk = false; shotDetail = name; break;
  }
}
check("screenshots", shotOk, shotDetail);

// 8. dossier_matches
let dossierOk = false;
let dossierDetail = "";
try {
  const expected = Buffer.from(buildDossier(outDir, { text_max_bytes: 65536 }));
  const actual = readFileSync(join(outDir, "dossier.json"));
  dossierOk = expected.equals(actual) && actual.length <= 1536 * 1024;
  dossierDetail = dossierOk ? "" : "dossier bytes differ or past 1.5 MiB";
} catch (e) {
  dossierDetail = String(e.message || e).slice(0, 200);
}
check("dossier_matches", dossierOk, dossierDetail);

// 9. integrity: the page data recomputes the same board and strip is green
let intOk = false;
let intDetail = "";
try {
  const dataText = readFileSync(join(outDir, "data.js"), "utf8");
  const data = JSON.parse(dataText.slice(dataText.indexOf("{"), dataText.lastIndexOf("}") + 1));
  const bySlug = new Map(data.radar.rows.map((r) => [r.slug, r]));
  intOk =
    data.radar.checks.every((c) => c.ok) &&
    rows.every((r) => {
      const d = bySlug.get(r.slug);
      return d && d.rank === r.rank && d.implied === r.implied_value_usd;
    });
  intDetail = intOk ? "" : "strip or recompute mismatch";
} catch (e) {
  intDetail = String(e.message || e).slice(0, 200);
}
check("integrity", intOk, intDetail);

let passed = 0;
for (const r of results) {
  console.log((r.ok ? "PASS " : "FAIL ") + r.name + (r.detail ? ": " + r.detail : ""));
  if (r.ok) passed++;
}
console.log(passed + "/" + results.length + " PASS");
process.exit(passed === results.length ? 0 : 1);
