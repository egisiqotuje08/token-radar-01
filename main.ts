// token-radar-01 — the radar program. Node 22, standard library only, erasable TypeScript.
//
//   node main.ts --input /input/snapshot.json
//
// Reads the sealed snapshot, scores every pre-token protocol with lib/model.ts, writes
// /output/board.json (the ranked board), /output/data.js (the page's whole dataset), copies this
// repository's dashboard/ and screenshots/ into /output, and last writes /output/dossier.json with the
// vendored make.fun library, which the scorer rebuilds byte for byte.
//
// dashboard/model.js is emitted from lib/model.ts at build time, so the page and this program run one
// copy of the model and cannot disagree: the page recomputes every implied value it displays.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input ../input/snapshot.json

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import model from './lib/model.ts';
import { buildDossier } from './vendor/makefun-board.ts';

const here = fileURLToPath(new URL('.', import.meta.url));

/** The scorer's caps: the text cap shapes the bytes, the rest only refuse. */
const TEXT_MAX_BYTES = 65_536;
const SCREENSHOT_CAPS = { max: 4, max_bytes: 524_288 };
const DASHBOARD_CAPS = { max_files: 400, max_bytes: 4_194_304 };
const IMAGE_NAME = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/;
/** The three the judge asks for, plus a fourth showing live tokens held apart from the board. */
const REQUIRED_SHOTS = ['1-board', '2-detail', '3-filtered'];
const EARLY_ROWS = 160;
const LIVE_ROWS = 24;
const BOARD_MIN_ROWS = 100;

/** --name <value> or --name=<value>, else the fallback. */
function arg(name: string, fallback: string): string {
  const at = process.argv.indexOf(`--${name}`);
  if (at >= 0 && at + 1 < process.argv.length) return process.argv[at + 1]!;
  const withEquals = process.argv.find((a) => a.startsWith(`--${name}=`));
  return withEquals === undefined ? fallback : withEquals.slice(name.length + 3);
}

const inputArg = arg('input', '/input');
const inputFile = inputArg.endsWith('.json') ? inputArg : join(inputArg, 'snapshot.json');
if (!existsSync(inputFile)) {
  process.stderr.write(`token radar: no snapshot at ${inputFile}: pass --input <snapshot.json|directory> or mount the sealed /input\n`);
  process.exit(2);
}
const out = arg('output', process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const snapshot = JSON.parse(readFileSync(inputFile, 'utf8'));

const rows = model.buildBoard(snapshot, EARLY_ROWS);
const live = model.buildLive(snapshot, LIVE_ROWS);

/** Refuse to write a board the gate would refuse, with the reason. */
function assertBoard(list: typeof rows): void {
  const watch = new Set<string>(snapshot.watchlist as string[]);
  const seen = new Set(list.map((r) => r.slug));
  const missing = [...watch].filter((s) => !seen.has(s));
  if (missing.length > 0) throw new Error(`board misses ${missing.length} watchlist slugs: ${missing.slice(0, 4).join(', ')}`);
  if (list.length < BOARD_MIN_ROWS) throw new Error(`board has ${list.length} rows, under the ${BOARD_MIN_ROWS} the gate takes`);
  list.forEach((r, i) => {
    if (r.rank !== i + 1) throw new Error(`row ${i} carries rank ${r.rank}`);
    if (i > 0 && r.implied_value_usd > list[i - 1]!.implied_value_usd) throw new Error(`row ${r.slug} outranks the row above it`);
    if (r.farm_steps.length < 3 || r.farm_steps.length > 12) throw new Error(`${r.slug} has ${r.farm_steps.length} farm steps`);
    r.farm_steps.forEach((s) => {
      const n = s.trim().length;
      if (n < 20 || n > 600) throw new Error(`${r.slug} has a farm step of ${n} characters`);
    });
  });
}
assertBoard(rows);

mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'board.json'), `${JSON.stringify({ rows }, null, 0)}\n`);

// The page's dataset: one compact record per row, no farm steps (the page derives them with the same
// model), plus the live-token set and the metadata the header states.
const payload = {
  schema: 'makefun/token-radar/v1',
  as_of: snapshot.as_of,
  source: snapshot.source,
  floor_usd: snapshot.floor_usd,
  scanned: snapshot.protocols.length,
  watchlist: snapshot.watchlist.length,
  watchlist_slugs: snapshot.watchlist,
  board_size: rows.length,
  live_size: live.length,
  model_version: model.VERSION,
  model: model.MODEL,
  rows: rows.map((r) => ({
    rank: r.rank,
    slug: r.slug,
    name: r.name,
    category: r.category,
    chains: r.chains,
    tvl_usd: r.tvl_usd,
    change_7d: r.change_7d,
    listed_at: r.listed_at,
    age_days: r.age_days,
    implied_value_usd: r.implied_value_usd,
    model: r.model
  })),
  live
};
writeFileSync(join(out, 'data.js'), `window.RADAR=${JSON.stringify(payload)};\n`);

/** Copy a directory's regular files into `to`; returns the names copied. */
function copyFiles(from: string, to: string): string[] {
  if (!existsSync(from)) return [];
  mkdirSync(to, { recursive: true });
  const copied: string[] = [];
  for (const name of readdirSync(from)) {
    if (name.startsWith('.')) continue;
    const path = join(from, name);
    if (!statSync(path).isFile()) continue;
    copyFileSync(path, join(to, name));
    copied.push(name);
  }
  return copied;
}

const dash = copyFiles(join(here, 'dashboard'), join(out, 'dashboard'));
// One model, two runtimes: the page loads the same bytes this program imported.
copyFileSync(join(here, 'lib', 'model.ts'), join(out, 'dashboard', 'model.js'));
dash.push('model.js');

const shots = copyFiles(join(here, 'screenshots'), join(out, 'screenshots'));
const missingShots = REQUIRED_SHOTS.filter((stem) => !shots.some((name) => name === stem || name.startsWith(`${stem}.`)));
if (shots.length < 3 || missingShots.length > 0) {
  const detail = missingShots.length > 0 ? `missing ${missingShots.join(', ')}` : `only ${shots.length} images`;
  process.stderr.write(`token radar: screenshots/: ${detail}; hand in the board, a detail view and a filtered view\n`);
  process.exit(1);
}
for (const name of shots) {
  if (!IMAGE_NAME.test(name)) {
    process.stderr.write(`token radar: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters\n`);
    process.exit(1);
  }
  const size = statSync(join(here, 'screenshots', name)).size;
  if (size > SCREENSHOT_CAPS.max_bytes) {
    process.stderr.write(`token radar: screenshots/${name} is ${size} bytes, over the ${SCREENSHOT_CAPS.max_bytes} the gate takes\n`);
    process.exit(1);
  }
}
for (const need of ['index.html', 'app.js', 'app.css', 'model.js']) {
  if (!dash.includes(need)) {
    process.stderr.write(`token radar: dashboard/ has no ${need}\n`);
    process.exit(1);
  }
}
// The dossier shows every source file whole only while the text fits 65,536 bytes: refuse a page whose
// source would be cut, so the judge always reads the whole dashboard rather than a truncated tail.
const dashBytes = readdirSync(join(here, 'dashboard')).reduce((n, name) => n + statSync(join(here, 'dashboard', name)).size, 0) + statSync(join(here, 'lib', 'model.ts')).size;
if (dashBytes > 64_000) {
  process.stderr.write(`token radar: dashboard source is ${dashBytes} bytes, too close to the 65,536 the dossier's text holds\n`);
  process.exit(1);
}

const dossier = buildDossier(out, { text_max_bytes: TEXT_MAX_BYTES, screenshots: SCREENSHOT_CAPS, dashboard: DASHBOARD_CAPS });
writeFileSync(join(out, 'dossier.json'), dossier);
// The cut line is a sentence in the dossier's text, never a substring of the base64 images: read the text.
if ((JSON.parse(Buffer.from(dossier).toString('utf8')) as { text: string }).text.includes('[Cut at ')) {
  process.stderr.write('token radar: the dossier cut the dashboard source; shorten the page so the judge reads all of it\n');
  process.exit(1);
}

process.stdout.write(
  `token radar: ${snapshot.protocols.length} protocols scanned, ${snapshot.watchlist.length} on the watchlist, ${rows.length} ranked (${rows.length - snapshot.watchlist.length} below the floor), ${live.length} live set aside\n` +
    `token radar: rank 1 ${rows[0]!.slug} at $${rows[0]!.implied_value_usd.toLocaleString('en-US')}, rank ${rows.length} ${rows[rows.length - 1]!.slug} at $${rows[rows.length - 1]!.implied_value_usd.toLocaleString('en-US')}\n` +
    `token radar: wrote board.json, data.js, dashboard/ (${dash.length} files), screenshots/ (${shots.length}), dossier.json to ${out}\n`
);
