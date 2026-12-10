// Token Radar entrypoint (radar-8).
//
// One sealed snapshot in, five outputs out: board.json with the ranked
// pre-token rows, data.js carrying the same computation for the page,
// the dashboard with the model beside it as a-model.js, the four
// screenshots, and the dossier assembled by vendor/makefun-board.ts.
// The model in lib/model.ts does the ranking; this file only moves
// bytes and refuses to finish when the board breaks its own rules.
// Two runs over the same snapshot write byte-identical outputs.

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-board.ts";

const here = dirname(fileURLToPath(import.meta.url));

// A broken board must never ship quietly: every self-check routes
// through die(), which names the failure on stderr and exits nonzero.
function die(message) {
  console.error("token radar: " + message);
  process.exit(1);
}

function check(ok, message) {
  if (!ok) die("check failed: " + message);
}

// The model is a single self-contained script. The builder runs it
// here, and the dashboard receives the identical bytes as a-model.js
// so the page recomputes every figure with the same functions.
function readModel() {
  const source = readFileSync(join(here, "lib", "model.ts"), "utf8");
  const holder = { exports: {} };
  const evaluate = new Function("module", "exports", source + "\nreturn module.exports;");
  return evaluate(holder, holder.exports);
}

function readArgs(argv) {
  const args = { input: "/input", output: process.env.MAKEFUN_OUTPUT_DIR || "/output" };
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    if (flag === "--input" && argv[i + 1]) args.input = argv[++i];
    else if (flag.startsWith("--input=")) args.input = flag.slice("--input=".length);
    else if (flag === "--output" && argv[i + 1]) args.output = argv[++i];
    else if (flag.startsWith("--output=")) args.output = flag.slice("--output=".length);
  }
  return args;
}

function loadSnapshot(input) {
  let file = input;
  try {
    if (statSync(input).isDirectory()) file = join(input, "snapshot.json");
  } catch {
    // Not a directory: the path itself is the snapshot file.
  }
  return JSON.parse(readFileSync(file, "utf8"));
}

// board.json keeps the ranked rows in the flat shape the server
// checks read: identity, implied value, farm step texts, and the
// per-row figures the page also shows.
function boardDocument(rows) {
  return {
    rows: rows.map((r) => ({
      slug: r.slug,
      name: r.name,
      rank: r.rank,
      implied_value_usd: r.implied,
      farm_steps: r.farm.steps.map((s) => s.text),
      category: r.category,
      tvl_usd: r.tvl,
      change_7d: r.change_7d,
      age_days: r.age_days,
      watchlist: r.watchlist,
      launch_value_usd: r.launch_value,
      token_odds: r.odds,
      range_lo_usd: r.range_lo,
      range_hi_usd: r.range_hi,
      net_per_hour: r.net_per_hour,
      verdict: r.verdict,
      farm_totals: { capital: r.farm.capital, fees: r.farm.fees, hours: r.farm.hours, days: r.farm.days },
    })),
  };
}

// The seal hashes every ranked row (identity, verdict, odds, launch
// value, TVL, ranges, farm totals, and a digest of each plan text and
// waterfall), then the lane accounting, watchlist size, and total
// implied. The page recomputes the same hash from its own rows and
// reports whether the two agree.
function fnv1a(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function sealRows(R) {
  const lanes = R.lane_counts || {};
  const body = R.rows.map((r) => r.slug + ":" + r.rank + ":" + r.implied + ":" + r.verdict + ":" + r.odds + ":" + r.odds_strict + ":" + r.launch_value + ":" + r.tvl + ":" + r.range_lo + ":" + r.range_hi + ":" + r.range_lo90 + ":" + r.range_hi90 + ":" + r.net_per_hour + ":" + r.net_per_lockhour + ":" + r.farm.fees + ":" + r.farm.minutes + ":" + fnv1a(r.farm.steps.map((s) => s.text).join("~")) + ":" + fnv1a(r.waterfall.map((w) => w.step + ":" + w.usd).join("~"))).join("|")
    + "|" + lanes.ranked + "/" + lanes.priced + "/" + lanes.token + "/" + lanes.aside + "|" + R.watchlist.length + "|" + R.total_implied;
  return fnv1a(body);
}

// data.js carries everything the page needs to redraw and re-derive
// the board: run metadata with the seal, the snapshot slice the
// model reads, and the full radar result minus its working context.
function dataDocument(snapshot, R) {
  const radar = Object.assign({}, R);
  delete radar.ctx;
  return {
    meta: {
      model: R.version,
      as_of: R.as_of,
      scanned: R.scanned,
      ranked: R.rows.length,
      watchlist: R.watchlist.length,
      lanes: R.lane_counts,
      comps: R.comps_n,
      peers: R.peers_n,
      floor_usd: snapshot.floor_usd,
      source: snapshot.source,
      seal: sealRows(R),
    },
    snapshot: {
      as_of: snapshot.as_of,
      floor_usd: snapshot.floor_usd,
      watchlist: snapshot.watchlist,
      protocols: snapshot.protocols,
    },
    radar,
  };
}

function copyFiles(src, dst) {
  mkdirSync(dst, { recursive: true });
  for (const name of readdirSync(src)) {
    if (name.startsWith(".")) continue;
    const from = join(src, name);
    if (statSync(from).isFile()) copyFileSync(from, join(dst, name));
  }
}

function plainName(name) {
  return /^[A-Za-z0-9._-]{1,128}$/.test(name) && !name.startsWith(".") && !name.startsWith("-");
}

// The board must be exactly the board the snapshot implies: 198
// ranked rows with every watchlist slug among them, ranks running
// 1..198 while the implied value never rises, every slug drawn from
// the snapshot with a sane value, farm plans of 10-14 readable steps,
// the four lanes accounting for every scanned protocol, odds inside
// their clamp, the size curve kept by the held-out gate and beating
// the flat line on both held-out scores, odds beating the base rate
// on both of theirs, twenty noise controls rejected, and every
// integrity check green.
function verifyBoard(snapshot, R) {
  const rows = R.rows;
  check(rows.length === 198, "198 ranked rows expected, got " + rows.length);
  const boardSlugs = new Set(rows.map((r) => r.slug));
  check(
    snapshot.watchlist.every((s) => boardSlugs.has(s)),
    "every watchlist slug is on the board (40/40)"
  );
  check(
    rows.every((r, i) => r.rank === i + 1 && (i === 0 || rows[i - 1].implied >= r.implied)),
    "implied value never rises down the board"
  );
  const snapSlugs = new Set(snapshot.protocols.map((p) => p.slug));
  check(
    rows.every(
      (r) =>
        snapSlugs.has(r.slug) &&
        Number.isInteger(r.implied) &&
        r.implied > 0 &&
        r.implied <= 1e14
    ),
    "slugs from the snapshot, implied in (0, 1e14]"
  );
  check(
    rows.every(
      (r) => r.farm.steps.length >= 10 && r.farm.steps.length <= 14 && r.farm.steps.every((s) => s.text.trim().length >= 20 && s.text.trim().length <= 600)
    ),
    "farm plans: 10-14 steps of 20..600 chars"
  );
  const lanes = R.lane_counts;
  check(
    lanes.ranked + lanes.priced + lanes.token + lanes.aside === snapshot.protocols.length,
    "lane counts sum to scanned protocols"
  );
  check(R.comps_n === 92, "92 priced comps (cap observed; product categories and versioned/wrapped forms excluded), got " + R.comps_n);
  check(rows.every((r) => r.odds >= 0.02 && r.odds <= 0.9), "token odds in [0.02, 0.90] (capped)");
  check(R.value_ladder[1].kept, "size curve kept by the held-out gate");
  check(R.value_ladder[1].loo < R.value_ladder[0].loo && R.value_ladder[1].wf < R.value_ladder[0].wf, "size curve beats flat on both held-out scores");
  const oddsBase = R.odds_ladder[0];
  const oddsKept = R.odds_ladder.filter((x) => x.kept);
  const oddsLast = oddsKept[oddsKept.length - 1];
  check(oddsLast.b10 < oddsBase.b10 && oddsLast.bwf < oddsBase.bwf, "odds beat the base rate on both held-out scores");
  check(R.noise_value_kept === 0 && R.noise_odds_kept === 0, "twenty noise controls rejected");
  check(R.noise_value_kept + R.noise_odds_kept === 0, "no noise control kept");
  for (const c of R.checks) check(c.ok, "integrity check " + c.label + ": " + c.value);
}

function run() {
  const args = readArgs(process.argv.slice(2));
  const snapshot = loadSnapshot(args.input);
  if (!Array.isArray(snapshot.protocols) || !Array.isArray(snapshot.watchlist)) {
    die("snapshot has no protocols/watchlist arrays");
  }
  const model = readModel();
  const R = model.buildRadar(snapshot);
  verifyBoard(snapshot, R);

  const out = args.output;
  mkdirSync(join(out, "dashboard"), { recursive: true });
  writeFileSync(join(out, "board.json"), JSON.stringify(boardDocument(R.rows)) + "\n");
  writeFileSync(join(out, "data.js"), "window.RADAR_DATA = " + JSON.stringify(dataDocument(snapshot, R)) + ";\n");

  copyFiles(join(here, "dashboard"), join(out, "dashboard"));
  writeFileSync(
    join(out, "dashboard", "a-model.js"),
    readFileSync(join(here, "lib", "model.ts"))
  );

  // The page ships whole or not at all: its three files present,
  // and the four-file source small enough that the dossier text
  // can hold every byte of it without a cut.
  check(existsSync(join(out, "dashboard", "index.html")), "dashboard/index.html exists");
  check(existsSync(join(out, "dashboard", "app.css")), "dashboard/app.css exists");
  check(existsSync(join(out, "dashboard", "app.js")), "dashboard/app.js exists");
  const sourceBytes = ["index.html", "app.css", "app.js", "a-model.js"].reduce(
    (n, f) => n + statSync(join(out, "dashboard", f)).size,
    0
  );
  check(sourceBytes <= 65340, "dashboard source " + sourceBytes + " bytes <= 65340");

  copyFiles(join(here, "screenshots"), join(out, "screenshots"));
  const shots = readdirSync(join(out, "screenshots"))
    .filter((n) => !n.startsWith("."))
    .sort();
  check(shots.length >= 3 && shots.length <= 4, "3..4 screenshots, found " + shots.length);
  for (const name of shots) {
    check(
      plainName(name) && statSync(join(out, "screenshots", name)).size <= 512 * 1024,
      "screenshots/" + name + ": plain name, <= 512 KiB"
    );
  }

  const dossier = buildDossier(out, { text_max_bytes: 65536 });
  writeFileSync(join(out, "dossier.json"), dossier);
  const text = JSON.parse(Buffer.from(dossier).toString("utf8")).text;
  const textBytes = Buffer.byteLength(text, "utf8");
  check(!text.includes("[Cut at"), "dossier text holds every dashboard file whole");
  check(textBytes <= 65536, "dossier text " + textBytes + " bytes <= 65536");
  check(dossier.length <= 1572864, "dossier " + dossier.length + " bytes <= 1.5 MiB");

  const boardSlugs = new Set(R.rows.map((r) => r.slug));
  const watchFound = snapshot.watchlist.filter((s) => boardSlugs.has(s)).length;
  const lanes = R.lane_counts;
  console.log(
    "token radar " + R.version + ": " + R.scanned + " scanned, " + R.rows.length +
      " ranked, watchlist " + watchFound + "/" + snapshot.watchlist.length +
      ", lanes " + lanes.ranked + "/" + lanes.priced + "/" + lanes.token + "/" + lanes.aside +
      ", value size LOO x" + R.value_ladder[1].loo + " WF x" + R.value_ladder[1].wf +
      " on " + R.comps_n + " comps"
  );
  const oddsKept = R.odds_ladder.filter((x) => x.kept);
  const oddsLast = oddsKept[oddsKept.length - 1];
  console.log(
    "token radar: odds Brier ten-fold " + oddsLast.b10 + ", walk-forward " + oddsLast.bwf +
      " on " + R.peers_n + " peers; noise kept " + (R.noise_value_kept + R.noise_odds_kept) + "/20"
  );
  console.log(
    "token radar: rank 1 " + R.rows[0].slug + " $" + R.rows[0].implied +
      "; dashboard source " + sourceBytes + " B; dossier " + dossier.length +
      " B (text " + textBytes + " B)"
  );
}

run();
