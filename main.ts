// Token Radar v4 (token-radar-01), Node 22, standard library only.
//
// Reads the sealed snapshot (--input <file|dir>, default /input), runs model radar-4 from lib/model.ts
// over every protocol, and writes to /output (or MAKEFUN_OUTPUT_DIR):
//   board.json    {rows:[{slug,name,rank,implied_value_usd,farm_steps,...}]}: the 198 pre-token protocols
//   data.js       window.RADAR: snapshot, rows (waterfall/odds/Net-hr/EV-density/10-step plan), live, 758 ledger
//   dashboard/    the page, plus dashboard/model.js: lib/model.ts byte for byte, so the page recomputes
//   screenshots/  the four 1440x900 renders the judge sees first
//   dossier.json  buildDossier's summary (vendor/makefun-board.ts, untouched)
// Deterministic: no clock, no randomness, no network; every tie breaks on slug.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input ../input/snapshot.json

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import model from './lib/model.ts';
import { buildDossier } from './vendor/makefun-board.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const TEXT_MAX_BYTES = 65_536;
const DASH_SOURCE_MAX = 64_500;
const IMAGE_NAME = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/;

/** --name <value> or --name=value from the command line. */
function arg(name: string, fallback: string): string {
  const at = process.argv.indexOf(`--${name}`);
  if (at >= 0 && at + 1 < process.argv.length) return process.argv[at + 1]!;
  const eq = process.argv.find((a) => a.startsWith(`--${name}=`));
  return eq === undefined ? fallback : eq.slice(name.length + 3);
}

/** Stop loudly: a board the gate would refuse is never written quietly. */
function fail(msg: string): never {
  process.stderr.write(`token radar: ${msg}\n`);
  process.exit(1);
}
function assert(ok: boolean, msg: string): void {
  if (!ok) fail(`assertion failed: ${msg}`);
}

const inputArg = arg('input', '/input');
const inputFile = existsSync(inputArg) && statSync(inputArg).isFile() ? inputArg : join(inputArg, 'snapshot.json');
if (!existsSync(inputFile)) {
  process.stderr.write(`token radar: no snapshot at ${inputFile}: pass --input <snapshot.json|directory>\n`);
  process.exit(2);
}
const out = arg('output', process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const snapshot = JSON.parse(readFileSync(inputFile, 'utf8'));
if (!Array.isArray(snapshot.protocols) || !Array.isArray(snapshot.watchlist)) fail('snapshot has no protocols/watchlist arrays');

// ------------------------------------------------------------------ model
const R = model.buildRadar(snapshot);
const rows = R.rows;
const slugs = new Set(snapshot.protocols.map((p: { slug: string }) => p.slug));
const lanes = R.lane_counts;

assert(rows.length === 198, `198 ranked rows expected, got ${rows.length}`);
assert(snapshot.watchlist.every((s: string) => rows.some((r: { slug: string }) => r.slug === s)), 'every watchlist slug is on the board (40/40)');
assert(rows.every((r: { rank: number }, i: number) => r.rank === i + 1), 'ranks run 1..198 with no gap');
assert(rows.every((r: { implied_value_usd: number }, i: number) => i === 0 || rows[i - 1].implied_value_usd >= r.implied_value_usd), 'implied value never rises down the board');
assert(rows.every((r: { slug: string; implied_value_usd: number }) => slugs.has(r.slug) && Number.isFinite(r.implied_value_usd) && r.implied_value_usd > 0 && r.implied_value_usd <= 1e14), 'slugs from the snapshot, implied in (0, 1e14]');
assert(rows.every((r: { farm_steps: string[] }) => r.farm_steps.length === 10 && r.farm_steps.every((s) => s.length >= 20 && s.length <= 600)), 'farm plans: 10 steps of 20..600 chars');
assert(lanes.ranked + lanes.live + lanes.token + lanes.aside === snapshot.protocols.length, 'every protocol sits in exactly one lane');
assert(R.fit.n === R.ctx.comps.length && R.fit.n > 0, 'the core fit uses every live comp');
assert(rows.every((r: { odds: number }) => r.odds >= 0.03 && r.odds <= 0.95), 'odds within [0.03, 0.95]');
assert(R.tests.loo.mult > 1 && R.tests.wf.mult > 1, 'LOO and walk-forward multipliers > 1');
assert(R.tests.placebo.rejected, 'placebo control rejected in held-out tests');
for (const c of R.checks) assert(c.ok, `integrity check ${c.label}: ${c.value}`);

// ------------------------------------------------------------------ board.json + data.js
const sens: Record<string, Record<string, number>> = {};
for (const v of R.sensitivity) sens[v.key] = v.ranks;

const board = rows.map((r: Record<string, unknown>) => ({
  slug: r.slug, name: r.name, rank: r.rank, implied_value_usd: r.implied_value_usd, farm_steps: r.farm_steps,
  category: r.category, tvl_usd: r.tvl_usd, change_7d: r.change_7d, age_days: r.age_days, watchlist: r.watchlist,
  token_odds: r.odds, net_per_hour: r.net_per_hour, ev_density: r.density, verdict: r.verdict, farm_totals: r.farm_totals,
}));

const data = {
  meta: {
    model: R.version, as_of: R.as_of, scanned: R.scanned, ranked: rows.length, watchlist: snapshot.watchlist.length,
    lanes, comps: R.fit.n, floor_usd: snapshot.floor_usd, source: snapshot.source,
  },
  snapshot: { as_of: snapshot.as_of, floor_usd: snapshot.floor_usd, watchlist: snapshot.watchlist, protocols: snapshot.protocols },
  fit: R.fit,
  calibration: R.calibration,
  odds_fit: R.odds_fit,
  tests: R.tests,
  sensitivity: R.sensitivity.map((v: { key: string; label: string; top10: number }) => ({ key: v.key, label: v.label, top10: v.top10 })),
  rows: rows.map((r: Record<string, unknown> & { slug: string }) => {
    const { ctx: _ignored, ...rest } = r as Record<string, unknown>;
    return { ...rest, sens: Object.fromEntries(Object.keys(sens).map((k) => [k, sens[k]![r.slug]])) };
  }),
  live: R.live,
  ledger: R.ledger,
  checks: R.checks,
};

mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'board.json'), `${JSON.stringify({ rows: board })}\n`);
writeFileSync(join(out, 'data.js'), `window.RADAR = ${JSON.stringify(data)};\n`);

// ------------------------------------------------------------------ dashboard + screenshots
/** Replace `to` with the regular, non-dot files of `from`. */
function copyFiles(from: string, to: string): string[] {
  rmSync(to, { recursive: true, force: true });
  mkdirSync(to, { recursive: true });
  if (!existsSync(from)) return [];
  const copied: string[] = [];
  for (const name of readdirSync(from).sort()) {
    if (name.startsWith('.') || !statSync(join(from, name)).isFile()) continue;
    copyFileSync(join(from, name), join(to, name));
    copied.push(name);
  }
  return copied;
}

const dash = copyFiles(join(here, 'dashboard'), join(out, 'dashboard'));
copyFileSync(join(here, 'lib', 'model.ts'), join(out, 'dashboard', 'model.js'));
for (const need of ['index.html', 'app.css', 'app.js']) assert(dash.includes(need), `dashboard/${need} exists`);
const dashBytes = ['index.html', 'app.css', 'app.js', 'model.js'].reduce((n, f) => n + statSync(join(out, 'dashboard', f)).size, 0);
assert(dashBytes <= DASH_SOURCE_MAX, `dashboard source ${dashBytes} bytes <= ${DASH_SOURCE_MAX}`);

const shots = copyFiles(join(here, 'screenshots'), join(out, 'screenshots'));
assert(shots.length >= 3 && shots.length <= 4, `3..4 screenshots, found ${shots.length}`);
for (const name of shots) assert(IMAGE_NAME.test(name) && statSync(join(out, 'screenshots', name)).size <= 524_288, `screenshots/${name}: plain name, <= 512 KiB`);

// ------------------------------------------------------------------ dossier (last)
const dossier = buildDossier(out, { text_max_bytes: TEXT_MAX_BYTES, screenshots: { max: 4, max_bytes: 524_288 }, dashboard: { max_files: 400, max_bytes: 4_194_304 } });
writeFileSync(join(out, 'dossier.json'), dossier);
const text = JSON.parse(Buffer.from(dossier).toString('utf8')).text as string;
assert(!text.includes('[Cut at'), 'dossier text holds every dashboard file whole');
assert(Buffer.byteLength(text, 'utf8') <= TEXT_MAX_BYTES, `dossier text <= ${TEXT_MAX_BYTES}`);
assert(dossier.length <= 1_572_864, `dossier ${dossier.length} bytes <= 1.5 MiB`);

const top = rows[0];
process.stdout.write(
  `token radar ${R.version}: ${R.scanned} scanned, ${rows.length} ranked, watchlist ${snapshot.watchlist.length}/${snapshot.watchlist.length}, ` +
    `lanes ${lanes.ranked}/${lanes.live}/${lanes.token}/${lanes.aside}, fit a=${R.fit.a.toFixed(3)} b=${R.fit.b.toFixed(3)} on ${R.fit.n} comps\n` +
    `token radar: LOO x${R.tests.loo.mult.toFixed(2)}, WF x${R.tests.wf.mult.toFixed(2)}, placebo rejected=${R.tests.placebo.rejected}\n` +
    `token radar: rank 1 ${top.slug} $${top.implied_value_usd}; dashboard source ${dashBytes} B; dossier ${dossier.length} B (text ${Buffer.byteLength(text)} B)\n`,
);
