// check-local.mjs — the gate's seven rows + model/ledger checks, run on built output before hand-in.
//
//   node check-local.mjs [out] [snapshot]
//
// Prints PASS/FAIL for each check and exits non-zero on any FAIL.

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import model from './lib/model.ts';
import { buildDossier } from './vendor/makefun-board.ts';

const OUT = process.argv[2] || 'out';
const SNAPSHOT = process.argv[3] || process.env.SNAPSHOT_PATH || '/home/hatch/workspace/makefun/kits/token-radar-01/token-radar-01-kit/input/snapshot.json';
const snapshot = JSON.parse(readFileSync(SNAPSHOT, 'utf8'));
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok, detail });
  process.stdout.write(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}\n`);
}

/** Parse width and height from raw PNG or JPEG bytes (stdlib only). */
function imageDims(buf) {
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 && buf.length >= 24) {
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20), type: 'PNG' };
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) { i++; continue; }
      while (buf[i] === 0xff) i++;
      const marker = buf[i++];
      if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
      if (i + 2 > buf.length) break;
      const len = buf.readUInt16BE(i);
      if ((marker >= 0xc0 && marker <= 0xc3) || (marker >= 0xc5 && marker <= 0xc7) || (marker >= 0xc9 && marker <= 0xcb) || (marker >= 0xcd && marker <= 0xcf)) {
        return { h: buf.readUInt16BE(i + 3), w: buf.readUInt16BE(i + 5), type: 'JPEG' };
      }
      i += len;
    }
  }
  return null;
}

const boardPath = join(OUT, 'board.json');
if (!existsSync(boardPath)) { process.stdout.write(`FAIL  board.json missing at ${boardPath}\n`); process.exit(1); }
const board = JSON.parse(readFileSync(boardPath, 'utf8'));
const rows = Array.isArray(board) ? board : board.rows;

// 1. board_file shape
const slugs = new Set(snapshot.protocols.map((p) => p.slug));
const badRows = rows.filter((r) => !slugs.has(r.slug) || !r.name || !Number.isInteger(r.rank) || r.rank < 1 || !Number.isInteger(r.implied_value_usd) || r.implied_value_usd < 1 || r.implied_value_usd > 1e14 || !Array.isArray(r.farm_steps));
check('board_file', Array.isArray(rows) && rows.length >= 100 && rows.length <= 4000 && badRows.length === 0,
  `${rows.length} rows, ${badRows.length} malformed`);

// 2. ranks exactly 1..N and implied non-increasing
const ranksOk = rows.every((r, i) => r.rank === i + 1);
const monoOk = rows.every((r, i) => i === 0 || r.implied_value_usd <= rows[i - 1].implied_value_usd);
const distinct = new Set(rows.map((r) => r.implied_value_usd)).size;
check('sorted_by_value', ranksOk && monoOk && distinct > 1, `ranks 1..${rows.length}, monotone ${monoOk}, ${distinct} distinct values`);

// 3. watchlist coverage
const present = new Set(rows.map((r) => r.slug));
const missing = snapshot.watchlist.filter((s) => !present.has(s));
check('coverage', missing.length === 0, `${snapshot.watchlist.length - missing.length}/${snapshot.watchlist.length} watchlist slugs present${missing.length ? ': missing ' + missing.slice(0, 4).join(', ') : ''}`);

// 4. farm steps: 3..12 strings, each 20..600 chars trimmed, and each states a cost and a time
let stepIssue = '';
for (const r of rows) {
  if (r.farm_steps.length < 3 || r.farm_steps.length > 12) { stepIssue = `${r.slug} has ${r.farm_steps.length} steps`; break; }
  for (const s of r.farm_steps) {
    const n = String(s).trim().length;
    if (n < 20 || n > 600) { stepIssue = `${r.slug} has a ${n}-character step`; break; }
    if (!/Cost:/.test(s) || !/Time:/.test(s)) { stepIssue = `${r.slug} has a step without cost or time`; break; }
  }
  if (stepIssue) break;
}
check('farm_steps', stepIssue === '', stepIssue || `all rows carry ${rows[0]?.farm_steps.length} steps with cost and time`);

// 5. dashboard files: index.html plus css and js, all present, <= 400 files / 4 MiB, no network address anywhere
const dashDir = join(OUT, 'dashboard');
const dashFiles = existsSync(dashDir) ? readdirSync(dashDir).filter((n) => statSync(join(dashDir, n)).isFile()) : [];
const hasHtml = dashFiles.includes('index.html');
const hasCss = dashFiles.some((n) => n.endsWith('.css'));
const hasJs = dashFiles.some((n) => n.endsWith('.js'));
let netIssue = '';
for (const n of dashFiles) {
  const text = readFileSync(join(dashDir, n), 'latin1');
  if (/https?:\/\//.test(text)) { netIssue = `${n} names a network address`; break; }
}
const dashBytes = dashFiles.reduce((n, f) => n + statSync(join(dashDir, f)).size, 0);
check('dashboard_files', hasHtml && hasCss && hasJs && netIssue === '' && dashFiles.length <= 400 && dashBytes <= 4 * 1024 * 1024,
  `${dashFiles.length} files, ${dashBytes} bytes${netIssue ? ', ' + netIssue : ', no network address'}`);

// 6. screenshots: 3 to 4, plain names, PNG/JPEG <= 512 KiB, long side <= 1440, short side >= 800
const shotDir = join(OUT, 'screenshots');
const shotNames = existsSync(shotDir) ? readdirSync(shotDir).filter((n) => !n.startsWith('.') && statSync(join(shotDir, n)).isFile()).sort() : [];
const NAME = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/;
let shotIssue = '';
const shotInfo = [];
for (const n of shotNames) {
  const bytes = readFileSync(join(shotDir, n));
  const dim = imageDims(bytes);
  if (!NAME.test(n)) { shotIssue = `${n} is not a plain name`; break; }
  if (!dim) { shotIssue = `${n} is neither PNG nor JPEG`; break; }
  if (bytes.length > 524288) { shotIssue = `${n} is ${bytes.length} bytes`; break; }
  const longSide = Math.max(dim.w, dim.h), shortSide = Math.min(dim.w, dim.h);
  if (longSide > 1440 || shortSide < 800) { shotIssue = `${n} is ${dim.w}x${dim.h} (need long<=1440, short>=800)`; break; }
  shotInfo.push(`${n}(${dim.w}x${dim.h}, ${(bytes.length / 1024).toFixed(1)}KB)`);
}
check('screenshots', shotNames.length >= 3 && shotNames.length <= 4 && shotIssue === '',
  `${shotNames.length} images: ${shotInfo.join(', ')}${shotIssue ? ', ' + shotIssue : ''}`);

// 7. dossier: present, <= 1.5 MiB, text <= 65536 B uncut, byte-identical to buildDossier
const dossierPath = join(OUT, 'dossier.json');
let dossierOk = false;
let dossierDetail = 'missing';
if (existsSync(dossierPath)) {
  const bytes = readFileSync(dossierPath);
  const rebuilt = Buffer.from(buildDossier(OUT, { text_max_bytes: 65536 }));
  const same = Buffer.compare(bytes, rebuilt) === 0;
  const doc = JSON.parse(bytes.toString('utf8'));
  const textBytes = Buffer.byteLength(doc.text, 'utf8');
  const uncut = !doc.text.includes('[Cut at');
  dossierOk = same && bytes.length <= 1.5 * 1024 * 1024 && doc.schema === 'makefun/dossier/v1' && Array.isArray(doc.images) && textBytes <= 65536 && uncut;
  dossierDetail = `${bytes.length} B (${(bytes.length / 1024).toFixed(1)} KB), ${doc.images?.length} images, text ${textBytes} B, uncut=${uncut}, byteMatch=${same}`;
}
check('dossier_matches', dossierOk, dossierDetail);

// 8. extra: model.buildRadar reproduces every board.json and data.js row identically
const dataJs = readFileSync(join(OUT, 'data.js'), 'utf8');
const payload = JSON.parse(dataJs.replace(/^window\.RADAR\s*=\s*/, '').replace(/;\s*$/, ''));
const R = model.buildRadar(snapshot);
let drift = '';
if (R.rows.length !== rows.length) drift = `row count ${R.rows.length} vs ${rows.length}`;
for (let i = 0; !drift && i < rows.length; i++) {
  const r = rows[i], m = R.rows[i], d = payload.rows[i];
  if (!m || !d || m.slug !== r.slug || m.rank !== r.rank || m.implied_value_usd !== r.implied_value_usd || d.implied_value_usd !== r.implied_value_usd) {
    drift = `row ${i + 1} (${r.slug}): model/board/data mismatch`;
    break;
  }
  if (m.farm_steps.length !== r.farm_steps.length || m.farm_steps.some((s, j) => s !== r.farm_steps[j])) {
    drift = `${r.slug}: farm plan differs between model and board`;
    break;
  }
}
check('model_agrees', drift === '', drift || `all ${rows.length} rows + 10-step plans identical across model.ts, board.json, data.js`);

// 9. extra: live tokens separate, 758/758 ledger, LOO/WF > 1, placebo rejected
const liveSlugs = new Set((payload.live || []).map((x) => x.slug));
const overlap = rows.filter((r) => liveSlugs.has(r.slug));
const lc = R.lane_counts;
const ledgerSum = lc.ranked + lc.live + lc.token + lc.aside;
check('live_and_evidence', overlap.length === 0 && ledgerSum === snapshot.protocols.length && R.tests.loo.mult > 1 && R.tests.wf.mult > 1 && R.tests.placebo.rejected,
  `live overlap=${overlap.length}, ledger=${ledgerSum}/${snapshot.protocols.length}, LOO x${R.tests.loo.mult.toFixed(2)}, WF x${R.tests.wf.mult.toFixed(2)}, placebo rejected=${R.tests.placebo.rejected}`);

const failed = results.filter((r) => !r.ok);
process.stdout.write(`\n${failed.length === 0 ? 'ALL PASS' : failed.length + ' FAILED'}: ${results.length} checks\n`);
process.exit(failed.length === 0 ? 0 : 1);
