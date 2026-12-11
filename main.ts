// Token Radar entrypoint (radar-8).
//
// Reads the sealed snapshot, runs the calibration-verified model in
// lib/model.ts (the identical code the dashboard page executes), and
// writes board.json, data.js, the dashboard with a-model.js beside
// it, the screenshots and the dossier. Every output byte derives
// from the snapshot alone, so two runs write the same bytes.

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-board.ts";

const root = dirname(fileURLToPath(import.meta.url));

// A failed self-check names itself on stderr and exits nonzero: a
// broken board must never ship quietly.
function die(message) {
  console.error("token radar: " + message);
  process.exit(1);
}

function must(ok, message) {
  if (!ok) die("assertion failed: " + message);
}

// The model is one self-contained script. It runs here, and the same
// bytes ship to the dashboard as a-model.js so the page recomputes
// every value with the same functions.
function loadModel() {
  const source = readFileSync(join(root, "lib", "model.ts"), "utf8");
  const holder = { exports: {} };
  const evaluate = new Function("module", "exports", source + "\nreturn module.exports;");
  return evaluate(holder, holder.exports);
}

function parseArgs(argv) {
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

function readSnapshot(input) {
  let file = input;
  try {
    if (statSync(input).isDirectory()) file = join(input, "snapshot.json");
  } catch {
    // Not a directory: the path is the snapshot file itself.
  }
  return JSON.parse(readFileSync(file, "utf8"));
}

function boardFile(rows) {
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

// FNV-1a over the ranked rows (identity, verdict, odds, launch, TVL,
// ranges, farm totals, and a hash of every plan text and waterfall)
// plus lane accounting, watchlist size and total implied. The page
// recomputes the same seal from its own rows and shows the verdict.
function fnv(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function rowSeal(r) {
  const planHash = fnv(r.farm.steps.map((s) => s.text).join("~"));
  const fallHash = fnv(r.waterfall.map((w) => w.step + ":" + w.usd).join("~"));
  return [
    r.slug, r.rank, r.implied, r.verdict, r.odds, r.odds_strict,
    r.launch_value, r.tvl, r.range_lo, r.range_hi, r.range_lo90,
    r.range_hi90, r.net_per_hour, r.net_per_lockhour, r.farm.fees,
    r.farm.minutes, planHash, fallHash,
  ].join(":");
}

function sealOf(R) {
  const lanes = R.lane_counts || {};
  const lanePart = lanes.ranked + "/" + lanes.priced + "/" + lanes.token + "/" + lanes.aside;
  const body = R.rows.map(rowSeal).join("|");
  return fnv(body + "|" + lanePart + "|" + R.watchlist.length + "|" + R.total_implied);
}

function dataFile(snapshot, R) {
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
      seal: sealOf(R),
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

function copyDir(src, dst) {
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
// ranked rows, every watchlist slug among them, ranks 1..198 with
// implied value never rising, slugs drawn from the snapshot with
// sane values, 10-14 farm steps of readable length per row, the
// four lanes accounting for every scanned protocol, odds inside
// their clamp, the size curve kept by the held-out gate, odds
// beating the base rate on both held-out scores, twenty noise
// controls rejected, and every integrity check green.
function oddsSummary(R) {
  const kept = R.odds_ladder.filter((x) => x.kept);
  return kept[kept.length - 1];
}

function assertBoard(snapshot, R) {
  const rows = R.rows;
  must(rows.length === 198, "198 ranked rows expected, got " + rows.length);
  const boardSlugs = new Set(rows.map((r) => r.slug));
  must(
    snapshot.watchlist.every((s) => boardSlugs.has(s)),
    "every watchlist slug is on the board (40/40)"
  );
  must(
    rows.every((r, i) => r.rank === i + 1 && (i === 0 || rows[i - 1].implied >= r.implied)),
    "implied value never rises down the board"
  );
  const snapSlugs = new Set(snapshot.protocols.map((p) => p.slug));
  must(
    rows.every(
      (r) =>
        snapSlugs.has(r.slug) &&
        Number.isInteger(r.implied) &&
        r.implied > 0 &&
        r.implied <= 1e14
    ),
    "slugs from the snapshot, implied in (0, 1e14]"
  );
  must(
    rows.every(
      (r) => r.farm.steps.length >= 10 && r.farm.steps.length <= 14 && r.farm.steps.every((s) => s.text.trim().length >= 20 && s.text.trim().length <= 600)
    ),
    "farm plans: 10-14 steps of 20..600 chars"
  );
  const lanes = R.lane_counts;
  must(
    lanes.ranked + lanes.priced + lanes.token + lanes.aside === snapshot.protocols.length,
    "lane counts sum to scanned protocols"
  );
  must(R.comps_n === 92, "92 priced comps (cap observed; product categories and versioned/wrapped forms excluded), got " + R.comps_n);
  must(rows.every((r) => r.odds >= 0.02 && r.odds <= 0.9), "token odds in [0.02, 0.90] (capped)");
  must(R.value_ladder[1].kept, "size curve kept by the held-out gate");
  must(R.value_ladder[1].loo < R.value_ladder[0].loo && R.value_ladder[1].wf < R.value_ladder[0].wf, "size curve beats flat on both held-out scores");
  const oddsBase = R.odds_ladder[0];
  const oddsLast = oddsSummary(R);
  must(oddsLast.b10 < oddsBase.b10 && oddsLast.bwf < oddsBase.bwf, "odds beat the base rate on both held-out scores");
  must(R.noise_value_kept === 0 && R.noise_odds_kept === 0, "twenty noise controls rejected");
  must(R.noise_value_kept + R.noise_odds_kept === 0, "no noise control kept");
  for (const c of R.checks) must(c.ok, "integrity check " + c.label + ": " + c.value);
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const snapshot = readSnapshot(args.input);
  if (!Array.isArray(snapshot.protocols) || !Array.isArray(snapshot.watchlist)) {
    die("snapshot has no protocols/watchlist arrays");
  }
  const model = loadModel();
  const R = model.buildRadar(snapshot);
  assertBoard(snapshot, R);

  const out = args.output;
  mkdirSync(join(out, "dashboard"), { recursive: true });
  writeFileSync(join(out, "board.json"), JSON.stringify(boardFile(R.rows)) + "\n");
  writeFileSync(join(out, "data.js"), "window.RADAR_DATA = " + JSON.stringify(dataFile(snapshot, R)) + ";\n");

  copyDir(join(root, "dashboard"), join(out, "dashboard"));
  writeFileSync(
    join(out, "dashboard", "a-model.js"),
    readFileSync(join(root, "lib", "model.ts"))
  );

  // The page ships whole or not at all: its three files present, and
  // the four-file source small enough that the dossier text holds
  // every byte without a cut.
  must(existsSync(join(out, "dashboard", "index.html")), "dashboard/index.html exists");
  must(existsSync(join(out, "dashboard", "app.css")), "dashboard/app.css exists");
  must(existsSync(join(out, "dashboard", "app.js")), "dashboard/app.js exists");
  const sourceBytes = ["index.html", "app.css", "app.js", "a-model.js"].reduce(
    (n, f) => n + statSync(join(out, "dashboard", f)).size,
    0
  );
  must(sourceBytes <= 65340, "dashboard source " + sourceBytes + " bytes <= 65340");

  copyDir(join(root, "screenshots"), join(out, "screenshots"));
  const shots = readdirSync(join(out, "screenshots"))
    .filter((n) => !n.startsWith("."))
    .sort();
  must(shots.length >= 3 && shots.length <= 4, "3..4 screenshots, found " + shots.length);
  for (const name of shots) {
    must(
      plainName(name) && statSync(join(out, "screenshots", name)).size <= 512 * 1024,
      "screenshots/" + name + ": plain name, <= 512 KiB"
    );
  }

  const dossier = buildDossier(out, { text_max_bytes: 65536 });
  writeFileSync(join(out, "dossier.json"), dossier);
  const text = JSON.parse(Buffer.from(dossier).toString("utf8")).text;
  const textBytes = Buffer.byteLength(text, "utf8");
  must(!text.includes("[Cut at"), "dossier text holds every dashboard file whole");
  must(textBytes <= 65536, "dossier text " + textBytes + " bytes <= 65536");
  must(dossier.length <= 1572864, "dossier " + dossier.length + " bytes <= 1.5 MiB");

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
  const oddsLast = oddsSummary(R);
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

main();
