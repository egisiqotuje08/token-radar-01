// Token Radar entrypoint.
//
// Reads the frozen protocol snapshot, runs the shared model in lib/model.ts,
// checks the resulting board against the competition invariants, then writes
// board.json, the dashboard bundle (with its data.js payload) and the dossier
// the judge reads. Everything is derived from the snapshot at build time;
// nothing here reaches the network.

import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-board.ts";

// Directory this entrypoint lives in; lib/, dashboard/ and screenshots/ sit
// beside it regardless of the caller's working directory.
const root = dirname(fileURLToPath(import.meta.url));

// Any failed invariant aborts the build with a single clear line.
function fail(message) {
  console.error("token radar: " + message);
  process.exit(1);
}

function assert(ok, message) {
  if (!ok) fail("assertion failed: " + message);
}

// The model is plain script shared verbatim with the dashboard page, so load
// it by evaluating the file with a CommonJS-style module shim.
function loadModel() {
  const code = readFileSync(join(root, "lib", "model.ts"), "utf8");
  const mod = { exports: {} };
  const evaluate = new Function(
    "module",
    "exports",
    code + "\nreturn module.exports;",
  );
  return evaluate(mod, mod.exports);
}

// --input / --output, each in "--flag value" or "--flag=value" form. The
// defaults match the harness mounts, with MAKEFUN_OUTPUT_DIR as an override.
function parseArgs(argv) {
  const args = {
    input: "/input",
    output: process.env.MAKEFUN_OUTPUT_DIR || "/output",
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--input") args.input = argv[++i];
    else if (arg.startsWith("--input=")) args.input = arg.slice(8);
    else if (arg === "--output") args.output = argv[++i];
    else if (arg.startsWith("--output=")) args.output = arg.slice(9);
  }
  return args;
}

// The input may be the snapshot file itself or a directory holding it.
function readSnapshot(input) {
  const file = statSync(input).isDirectory()
    ? join(input, "snapshot.json")
    : input;
  return JSON.parse(readFileSync(file, "utf8"));
}

// The board the scorer reads: one row per ranked protocol. Farm plans run
// 10-14 steps in the model, but the board caps the list at 12 strings, so a
// longer plan keeps its first eleven steps plus the closing one.
function boardFile(rows) {
  return {
    rows: rows.map((r) => {
      const texts = r.farm.steps.map((step) => step.text);
      return {
        slug: r.slug,
        name: r.name,
        rank: r.rank,
        implied_value_usd: r.implied,
        farm_steps:
          texts.length > 12
            ? [...texts.slice(0, 11), texts[texts.length - 1]]
            : texts,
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
        farm_totals: {
          capital: r.farm.capital,
          fees: r.farm.fees,
          hours: r.farm.hours,
          days: r.farm.days,
        },
      };
    }),
  };
}

// FNV-1a, 32-bit, rendered as eight hex digits. The dashboard recomputes the
// same hash in-page, so the seal proves the page shows this exact board.
function fnv(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

// Seal over every figure a reader could be misled by: per-row identity,
// value, odds, ranges and hourly economics, the farm plan text and the
// value waterfall, then the lane census and the board total.
function sealOf(R) {
  const perRow = R.rows.map((r) =>
    [
      r.slug,
      r.rank,
      r.implied,
      r.verdict,
      r.odds,
      r.odds_strict,
      r.launch_value,
      r.tvl,
      r.range_lo,
      r.range_hi,
      r.range_lo90,
      r.range_hi90,
      r.net_per_hour,
      r.net_per_lockhour,
      r.farm.fees,
      r.farm.minutes,
      fnv(r.farm.steps.map((step) => step.text).join("~")),
      fnv(r.waterfall.map((w) => w.step + ":" + w.usd).join("~")),
    ].join(":"),
  );
  const lanes = R.lane_counts;
  const tail =
    "|" +
    [lanes.ranked, lanes.priced, lanes.token, lanes.aside].join("/") +
    "|" +
    R.watchlist.length +
    "|" +
    R.total_implied;
  return fnv(perRow.join("|") + tail);
}

// Payload for the dashboard page: headline meta (with the seal), the raw
// snapshot so the page can recompute the board live, and the model output
// minus its internal context.
function dataFile(snapshot, R) {
  const { ctx, ...radar } = R;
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

// Copy a directory tree, skipping dotfiles so local clutter never ships.
function copyDir(src, dst) {
  mkdirSync(dst, { recursive: true });
  for (const name of readdirSync(src)) {
    if (name.startsWith(".")) continue;
    const from = join(src, name);
    const to = join(dst, name);
    if (statSync(from).isDirectory()) copyDir(from, to);
    else copyFileSync(from, to);
  }
}

// A plain file name: word characters, dots and dashes only, never hidden
// and never something a shell could read as a flag.
function isPlainName(name) {
  return (
    /^[A-Za-z0-9._-]{1,128}$/.test(name) &&
    !name.startsWith(".") &&
    !name.startsWith("-")
  );
}

// The board must be exactly the radar the brief promises before anything is
// written: full watchlist coverage, monotone ranks and values, farm plans
// of sane length, a lane census that accounts for every scanned protocol,
// and model ladders that actually beat their baselines with no noise term
// sneaking through.
function assertBoard(snapshot, R) {
  const rows = R.rows;
  assert(rows.length === 197, "board holds 197 rows, got " + rows.length);

  const boardSlugs = new Set(rows.map((r) => r.slug));
  const watchOnBoard = snapshot.watchlist.filter((slug) =>
    boardSlugs.has(slug),
  ).length;
  assert(
    watchOnBoard === 39,
    "39 of 40 watchlist slugs on board (1 live), got " + watchOnBoard,
  );

  const knownSlugs = new Set(snapshot.protocols.map((p) => p.slug));
  rows.forEach((r, i) => {
    assert(r.rank === i + 1, "rank sequence at row " + i);
    if (i > 0) {
      assert(
        r.implied <= rows[i - 1].implied,
        "implied value never rises at rank " + r.rank,
      );
    }
    assert(knownSlugs.has(r.slug), "slug from snapshot: " + r.slug);
    assert(
      Number.isInteger(r.implied) && r.implied > 0 && r.implied <= 1e14,
      "implied value in range for " + r.slug,
    );
    const steps = r.farm.steps;
    assert(
      steps.length >= 10 && steps.length <= 14,
      "farm plan of 10-14 steps for " + r.slug,
    );
    for (const step of steps) {
      const len = step.text.trim().length;
      assert(len >= 20 && len <= 600, "farm step length for " + r.slug);
    }
    assert(
      r.odds >= 0.02 && r.odds <= 0.9,
      "token odds in [0.02, 0.90] for " + r.slug,
    );
  });

  const lanes = R.lane_counts;
  assert(
    lanes.ranked + lanes.priced + lanes.token + lanes.aside ===
      snapshot.protocols.length,
    "lanes account for every protocol",
  );
  assert(R.comps_n === 92, "92 comparable launches, got " + R.comps_n);

  const valueBase = R.value_ladder[0];
  const valueKept = R.value_ladder[1];
  assert(valueKept.kept, "value ladder keeps its size curve");
  assert(
    valueKept.loo < valueBase.loo && valueKept.wf < valueBase.wf,
    "value ladder beats the flat baseline held out",
  );

  const oddsBase = R.odds_ladder[0];
  const oddsKept = R.odds_ladder.filter((entry) => entry.kept);
  const oddsLast = oddsKept[oddsKept.length - 1];
  assert(
    oddsLast.b10 < oddsBase.b10 && oddsLast.bwf < oddsBase.bwf,
    "odds ladder beats the base rate held out",
  );

  assert(R.noise_value_kept === 0, "no noise term kept in the value model");
  assert(R.noise_odds_kept === 0, "no noise term kept in the odds model");
  assert(
    R.checks.every((check) => check.ok),
    "every model self-check passes",
  );
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const snapshot = readSnapshot(args.input);
  assert(Array.isArray(snapshot.protocols), "snapshot.protocols is an array");
  assert(Array.isArray(snapshot.watchlist), "snapshot.watchlist is an array");

  const model = loadModel();
  const R = model.buildRadar(snapshot);
  assertBoard(snapshot, R);

  const out = args.output;
  const dashboardOut = join(out, "dashboard");
  mkdirSync(dashboardOut, { recursive: true });

  writeFileSync(
    join(out, "board.json"),
    JSON.stringify(boardFile(R.rows)) + "\n",
  );
  writeFileSync(
    join(out, "data.js"),
    "window.RADAR_DATA = " + JSON.stringify(dataFile(snapshot, R)) + ";\n",
  );

  // The page ships beside its data; the model source rides along as
  // a-model.js so the dossier shows it first and the page can recompute
  // the ranking with the very code that produced it.
  copyDir(join(root, "dashboard"), dashboardOut);
  writeFileSync(
    join(dashboardOut, "a-model.js"),
    readFileSync(join(root, "lib", "model.ts"), "utf8"),
  );
  for (const name of ["index.html", "app.css", "app.js"]) {
    assert(existsSync(join(dashboardOut, name)), "dashboard has " + name);
  }
  const sourceBytes = ["index.html", "app.css", "app.js", "a-model.js"].reduce(
    (sum, name) => sum + statSync(join(dashboardOut, name)).size,
    0,
  );
  assert(
    sourceBytes <= 65340,
    "dashboard source fits the dossier text cap: " + sourceBytes,
  );

  copyDir(join(root, "screenshots"), join(out, "screenshots"));
  const shots = readdirSync(join(out, "screenshots")).filter(
    (name) => !name.startsWith("."),
  );
  assert(
    shots.length >= 3 && shots.length <= 4,
    "3-4 screenshots, got " + shots.length,
  );
  for (const name of shots) {
    assert(isPlainName(name), "plain screenshot name: " + name);
    assert(
      statSync(join(out, "screenshots", name)).size <= 512 * 1024,
      "screenshot within 512KiB: " + name,
    );
  }

  const dossier = buildDossier(out, { text_max_bytes: 65536 });
  writeFileSync(join(out, "dossier.json"), dossier);
  const dossierText = JSON.parse(
    Buffer.from(dossier).toString("utf8"),
  ).text;
  assert(!dossierText.includes("[Cut at"), "dossier text is not cut");
  const textBytes = Buffer.byteLength(dossierText, "utf8");
  assert(textBytes <= 65536, "dossier text within cap: " + textBytes);
  assert(
    dossier.length <= 1572864,
    "dossier within 1.5MiB: " + dossier.length,
  );

  const lanes = R.lane_counts;
  const value = R.value_ladder[1];
  const oddsKept = R.odds_ladder.filter((entry) => entry.kept);
  const odds = oddsKept[oddsKept.length - 1];
  console.log(
    R.version +
      " scanned=" + R.scanned +
      " ranked=" + R.rows.length +
      " watchlist=" + R.watchlist.length +
      " lanes=" + lanes.ranked + "/" + lanes.priced + "/" +
      lanes.token + "/" + lanes.aside +
      " value LOO x" + value.loo + " WF x" + value.wf +
      " comps=" + R.comps_n,
  );
  console.log(
    "odds Brier10=" + odds.b10 + " BrierWF=" + odds.bwf +
      " peers=" + R.peers_n +
      " noise kept value=" + R.noise_value_kept +
      " odds=" + R.noise_odds_kept,
  );
  console.log(
    "rank1 " + R.rows[0].slug +
      " implied=$" + R.rows[0].implied +
      " dashboard source=" + sourceBytes + "B" +
      " dossier=" + dossier.length + "B",
  );
}

main();
