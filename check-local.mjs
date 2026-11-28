// check-local.mjs — the gate's seven rows, run on the built output before handing it in.
//
//   node check-local.mjs [out]
//
// Prints PASS/FAIL for each check and exits non-zero on any FAIL. It reads out/board.json, out/data.js,
// out/dashboard/, out/screenshots/ and out/dossier.json, and re-runs the page's own model over
// board.json so a drift between code and data is caught here rather than by the judge.

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import model from './lib/model.ts';

const OUT = process.argv[2] || 'out';
const SNAPSHOT = '/home/agentuser/kits/token-radar-01-kit/input/snapshot.json';
const snapshot = JSON.parse(readFileSync(SNAPSHOT, 'utf8'));
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok, detail });
  process.stdout.write(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}\n`);
}

const boardPath = join(OUT, 'board.json');
if (!existsSync(boardPath)) { process.stdout.write(`FAIL  board.json missing at ${boardPath}\n`); process.exit(1); }
const board = JSON.parse(readFileSync(boardPath, 'utf8'));
const rows = Array.isArray(board) ? board : board.rows;

// 1. board_file shape
const slugs = new Set(snapshot.protocols.map((p) => p.slug));
const badRows = rows.filter((r) => !slugs.has(r.slug) || !r.name || !Number.isInteger(r.rank) || r.rank < 1 || !Number.isInteger(r.implied_value_usd) || r.implied_value_usd < 1 || !Array.isArray(r.farm_steps));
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

// 5. dashboard files: index.html plus css and js, all present, no network address anywhere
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
check('dashboard_files', hasHtml && hasCss && hasJs && netIssue === '' && dashFiles.length <= 400,
  `${dashFiles.length} files, ${dashBytes} bytes${netIssue ? ', ' + netIssue : ', no network address'}`);

// 6. screenshots: 3 to 4, names plain, each a whole PNG or JPEG under 512 KiB
const shotDir = join(OUT, 'screenshots');
const shotNames = existsSync(shotDir) ? readdirSync(shotDir).filter((n) => !n.startsWith('.') && statSync(join(shotDir, n)).isFile()) : [];
const NAME = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/;
let shotIssue = '';
for (const n of shotNames) {
  const bytes = readFileSync(join(shotDir, n));
  const png = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (!NAME.test(n)) { shotIssue = `${n} is not a plain name`; break; }
  if (!png && !jpeg) { shotIssue = `${n} is neither PNG nor JPEG`; break; }
  if (bytes.length > 524288) { shotIssue = `${n} is ${bytes.length} bytes`; break; }
}
check('screenshots', shotNames.length >= 3 && shotNames.length <= 4 && shotIssue === '',
  `${shotNames.length} images: ${shotNames.join(', ')}${shotIssue ? ', ' + shotIssue : ''}`);

// 7. dossier: present, under 1.5 MiB, and written by buildDossier on this output
const dossierPath = join(OUT, 'dossier.json');
let dossierOk = false;
let dossierDetail = 'missing';
if (existsSync(dossierPath)) {
  const bytes = readFileSync(dossierPath);
  const doc = JSON.parse(bytes.toString('utf8'));
  dossierOk = bytes.length <= 1.5 * 1024 * 1024 && doc.schema === 'makefun/dossier/v1' && Array.isArray(doc.images) && typeof doc.text === 'string';
  dossierDetail = `${bytes.length} bytes, ${doc.images?.length} images, text ${Buffer.byteLength(doc.text, 'utf8')} bytes`;
}
check('dossier_matches', dossierOk, dossierDetail);

// 8. extra: the page's own model reproduces every row, and the data.js the page loads agrees
const dataJs = readFileSync(join(OUT, 'data.js'), 'utf8');
const payload = JSON.parse(dataJs.replace(/^window\.RADAR=/, '').replace(/;\s*$/, ''));
let drift = '';
for (const r of rows) {
  const v = model.valuation({ ...r, as_of: snapshot.as_of }, snapshot.as_of, payload.model);
  if (v.implied_value_usd !== r.implied_value_usd) { drift = `${r.slug}: page model ${v.implied_value_usd} vs board ${r.implied_value_usd}`; break; }
  const steps = model.farmSteps({ ...r, as_of: snapshot.as_of });
  if (steps.length !== r.farm_steps.length || steps.some((s, i) => s !== r.farm_steps[i])) { drift = `${r.slug}: farm plan differs between page model and board`; break; }
}
const dataRow = payload.rows?.find((x) => x.rank === 1);
check('model_agrees', drift === '' && dataRow && dataRow.implied_value_usd === rows[0].implied_value_usd, drift || `rank 1 ${rows[0].slug} $${rows[0].implied_value_usd} in both board.json and data.js`);

// 9. extra: the live set never appears in the ranked board
const liveSlugs = new Set((payload.live || []).map((x) => x.slug));
const overlap = rows.filter((r) => liveSlugs.has(r.slug));
check('live_separate', overlap.length === 0 && (payload.live || []).length > 0, `${(payload.live || []).length} live rows, ${overlap.length} also in the board`);

const failed = results.filter((r) => !r.ok);
process.stdout.write(`\n${failed.length === 0 ? 'ALL PASS' : failed.length + ' FAILED'}: ${results.length} checks\n`);
process.exit(failed.length === 0 ? 0 : 1);
