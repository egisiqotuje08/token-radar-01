// Token Radar (radar-4) entrypoint.
//
// Reads the sealed snapshot, builds the ranked pre-token board with the
// radar-4 model in lib/model.ts (the same code the dashboard page runs),
// and writes the submission outputs: board.json, data.js for the page,
// the dashboard with model.js beside it, the screenshots, and the dossier
// built by vendor/makefun-board.ts. Everything derives from the snapshot
// alone; two runs write the same bytes.

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-board.ts";

const root = dirname(fileURLToPath(import.meta.url));

// Every gate the entry can check itself is asserted before the run is
// allowed to finish: a failed assertion names itself on stderr and the
// process exits nonzero, so a broken board never ships quietly.
function fail(message) {
  console.error("token radar: " + message);
  process.exit(1);
}

function assert(ok, message) {
  if (!ok) fail("assertion failed: " + message);
}

// The model ships as one self-contained script: main runs it here, and the
// identical bytes are written to the dashboard as model.js so the page
// recomputes every value with the same functions.
function loadModel() {
  const code = readFileSync(join(root, "lib", "model.ts"), "utf8");
  const mod = { exports: {} };
  const run = new Function("module", "exports", code + "\nreturn module.exports;");
  return run(mod, mod.exports);
}

function parseArgs(argv) {
  const args = { input: "/input", output: process.env.MAKEFUN_OUTPUT_DIR || "/output" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--input" && argv[i + 1]) args.input = argv[++i];
    else if (a.startsWith("--input=")) args.input = a.slice("--input=".length);
    else if (a === "--output" && argv[i + 1]) args.output = argv[++i];
    else if (a.startsWith("--output=")) args.output = a.slice("--output=".length);
  }
  return args;
}

function readSnapshot(input) {
  let file = input;
  try {
    if (statSync(input).isDirectory()) file = join(input, "snapshot.json");
  } catch {
    // not a directory: treat the path as the snapshot file itself
  }
  return JSON.parse(readFileSync(file, "utf8"));
}

function boardFile(rows) {
  return {
    rows: rows.map((r) => ({
      slug: r.slug,
      name: r.name,
      rank: r.rank,
      implied_value_usd: r.implied_value_usd,
      farm_steps: r.farm_steps,
      category: r.category,
      tvl_usd: r.tvl_usd,
      change_7d: r.change_7d,
      age_days: r.age_days,
      watchlist: r.watchlist,
      token_odds: r.odds,
      net_per_hour: r.net_per_hour,
      ev_density: r.density,
      verdict: r.verdict,
      farm_totals: r.farm_totals,
    })),
  };
}

function dataFile(snapshot, R) {
  const sensBySlug = {};
  for (const v of R.sensitivity) {
    for (const slug of Object.keys(v.ranks)) {
      (sensBySlug[slug] = sensBySlug[slug] || {})[v.key] = v.ranks[slug];
    }
  }
  return {
    meta: {
      model: R.version,
      as_of: R.as_of,
      scanned: R.scanned,
      ranked: R.rows.length,
      watchlist: R.watchlist.length,
      lanes: R.lane_counts,
      comps: R.fit.n,
      floor_usd: snapshot.floor_usd,
      source: snapshot.source,
    },
    snapshot: {
      as_of: snapshot.as_of,
      floor_usd: snapshot.floor_usd,
      watchlist: snapshot.watchlist,
      protocols: snapshot.protocols,
    },
    fit: R.fit,
    calibration: R.calibration,
    odds_fit: R.odds_fit,
    tests: R.tests,
    sensitivity: R.sensitivity.map((v) => ({ key: v.key, label: v.label, top10: v.top10 })),
    rows: R.rows.map((r) => ({ ...r, sens: sensBySlug[r.slug] })),
    live: R.live,
    ledger: R.ledger,
    checks: R.checks,
  };
}

function copyDir(src, dst) {
  mkdirSync(dst, { recursive: true });
  for (const name of readdirSync(src)) {
    if (name.startsWith(".")) continue;
    const from = join(src, name);
    if (statSync(from).isFile()) copyFileSync(from, join(dst, name));
  }
}

function isPlainName(name) {
  return /^[A-Za-z0-9._-]{1,128}$/.test(name) && !name.startsWith(".") && !name.startsWith("-");
}

// The board must be exactly the board the snapshot implies: 198 ranked
// rows, every watchlist slug among them, ranks running 1..198 with the
// implied value never rising, every slug drawn from the snapshot with a
// sane value, ten farm steps of readable length per row, the four lanes
// accounting for every scanned protocol, a fit over every live comp,
// odds inside their clamp, both held-out multipliers above one, the
// placebo control rejected, and every integrity check green.
function assertBoard(snapshot, R) {
  const rows = R.rows;
  assert(rows.length === 198, "198 ranked rows expected, got " + rows.length);
  const boardSlugs = new Set(rows.map((r) => r.slug));
  assert(
    snapshot.watchlist.every((s) => boardSlugs.has(s)),
    "every watchlist slug is on the board (40/40)"
  );
  assert(
    rows.every((r, i) => r.rank === i + 1 && (i === 0 || rows[i - 1].implied_value_usd >= r.implied_value_usd)),
    "implied value never rises down the board"
  );
  const snapSlugs = new Set(snapshot.protocols.map((p) => p.slug));
  assert(
    rows.every(
      (r) =>
        snapSlugs.has(r.slug) &&
        Number.isFinite(r.implied_value_usd) &&
        r.implied_value_usd > 0 &&
        r.implied_value_usd <= 1e14
    ),
    "slugs from the snapshot, implied in (0, 1e14]"
  );
  assert(
    rows.every(
      (r) => r.farm_steps.length === 10 && r.farm_steps.every((s) => s.length >= 20 && s.length <= 600)
    ),
    "farm plans: 10 steps of 20..600 chars"
  );
  const lanes = R.lane_counts;
  assert(
    lanes.ranked + lanes.live + lanes.token + lanes.aside === snapshot.protocols.length,
    "lane counts sum to scanned protocols"
  );
  const comps = snapshot.protocols.filter((p) => p.mcap_usd > 0 && p.tvl_usd > 0).length;
  assert(R.fit.n === comps && R.fit.n > 0, "fit uses every live comp");
  assert(rows.every((r) => r.odds >= 0.03 && r.odds <= 0.95), "token odds in [0.03, 0.95]");
  assert(R.tests.loo.mult > 1 && R.tests.wf.mult > 1, "LOO and walk-forward multipliers > 1");
  assert(R.tests.placebo.rejected, "placebo control rejected in held-out tests");
  for (const c of R.checks) assert(c.ok, "integrity check " + c.label + ": " + c.value);
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const snapshot = readSnapshot(args.input);
  if (!Array.isArray(snapshot.protocols) || !Array.isArray(snapshot.watchlist)) {
    fail("snapshot has no protocols/watchlist arrays");
  }
  const model = loadModel();
  const R = model.buildRadar(snapshot);
  assertBoard(snapshot, R);

  const out = args.output;
  mkdirSync(join(out, "dashboard"), { recursive: true });
  writeFileSync(join(out, "board.json"), JSON.stringify(boardFile(R.rows)) + "\n");
  writeFileSync(join(out, "data.js"), "window.RADAR = " + JSON.stringify(dataFile(snapshot, R)) + ";\n");

  copyDir(join(root, "dashboard"), join(out, "dashboard"));
  writeFileSync(
    join(out, "dashboard", "model.js"),
    readFileSync(join(root, "lib", "model.ts"))
  );

  // The page ships whole or not at all: its three files present, and the
  // four-file source small enough that the dossier text can hold every
  // byte of it without a cut.
  assert(existsSync(join(out, "dashboard", "index.html")), "dashboard/index.html exists");
  assert(existsSync(join(out, "dashboard", "app.css")), "dashboard/app.css exists");
  assert(existsSync(join(out, "dashboard", "app.js")), "dashboard/app.js exists");
  const sourceBytes = ["index.html", "app.css", "app.js", "model.js"].reduce(
    (n, f) => n + statSync(join(out, "dashboard", f)).size,
    0
  );
  assert(sourceBytes <= 64500, "dashboard source " + sourceBytes + " bytes <= 64500");

  copyDir(join(root, "screenshots"), join(out, "screenshots"));
  const shots = readdirSync(join(out, "screenshots"))
    .filter((n) => !n.startsWith("."))
    .sort();
  assert(shots.length >= 3 && shots.length <= 4, "3..4 screenshots, found " + shots.length);
  for (const name of shots) {
    assert(
      isPlainName(name) && statSync(join(out, "screenshots", name)).size <= 512 * 1024,
      "screenshots/" + name + ": plain name, <= 512 KiB"
    );
  }

  const dossier = buildDossier(out, { text_max_bytes: 65536 });
  writeFileSync(join(out, "dossier.json"), dossier);
  const text = JSON.parse(Buffer.from(dossier).toString("utf8")).text;
  const textBytes = Buffer.byteLength(text, "utf8");
  assert(!text.includes("[Cut at"), "dossier text holds every dashboard file whole");
  assert(textBytes <= 65536, "dossier text " + textBytes + " bytes <= 65536");
  assert(dossier.length <= 1572864, "dossier " + dossier.length + " bytes <= 1.5 MiB");

  const boardSlugs = new Set(R.rows.map((r) => r.slug));
  const watchFound = snapshot.watchlist.filter((s) => boardSlugs.has(s)).length;
  const lanes = R.lane_counts;
  console.log(
    "token radar " + R.version + ": " + R.scanned + " scanned, " + R.rows.length +
      " ranked, watchlist " + watchFound + "/" + snapshot.watchlist.length +
      ", lanes " + lanes.ranked + "/" + lanes.live + "/" + lanes.token + "/" + lanes.aside +
      ", fit a=" + R.fit.a.toFixed(3) + " b=" + R.fit.b.toFixed(3) + " on " + R.fit.n + " comps"
  );
  console.log(
    "token radar: LOO x" + R.tests.loo.mult.toFixed(2) + ", WF x" +
      R.tests.wf.mult.toFixed(2) + ", placebo rejected=" + R.tests.placebo.rejected
  );
  console.log(
    "token radar: rank 1 " + R.rows[0].slug + " $" + R.rows[0].implied_value_usd +
      "; dashboard source " + sourceBytes + " B; dossier " + dossier.length +
      " B (text " + textBytes + " B)"
  );
}

main();
