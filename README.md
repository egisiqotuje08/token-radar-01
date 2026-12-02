# Token Radar (radar-4)

A pre-token launch radar for make.fun's token-radar-01 bounty. It reads the
sealed DefiLlama snapshot (758 protocols), ranks the 198 genuine pre-token
protocols by a fitted implied value, separates the 129 live tokens into a
calibration lane, accounts for all 758 in a four-lane ledger, and gives
every ranked protocol a 10-step costed farm plan with a net-per-hour
verdict.

## Run

```sh
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts --input /path/to/snapshot.json
node check-local.mjs   # runs the entry twice, mirrors the gate (9 checks)
node check-dossier.mjs # dossier byte-equality against buildDossier
```

With no arguments the entry reads `/input/snapshot.json` (or a directory
holding one) and writes `/output`, as the grader runs it. Node 22.18+,
standard library only, no network; two runs write identical bytes.

Outputs: `board.json` (198 ranked rows), `data.js` (everything the page
renders), `dashboard/` (page + `model.js`), `screenshots/`, and
`dossier.json` built by `vendor/makefun-board.ts`.

## Model (radar-4, `lib/model.ts`)

- **Lanes.** Every protocol is classified from snapshot fields alone:
  ranked (records no token, not a wrapped/staked/bridged/versioned or
  exchange product), live (token trades, positive mcap), token-recorded
  without mcap, or set aside as a product of a traded token. The house
  watchlist (40) is a subset of the ranked lane, never its ceiling.
- **Fitted core.** `fitCore()` regresses ln(mcap) on ln(TVL) over the 128
  live comps (a = 6.965, b = 0.522). `categoryAdjustment()` scales by the
  category's median mcap/TVL, shrunk (k = 8) toward the global median and
  clamped to [0.5, 2].
- **Gated terms.** Growth (weight 0.35, clamped −50…100%), maturity
  (0.70 → 1.00 over 1095 days) and breadth (+0.02 per extra chain, cap 4)
  each apply only if `termTests()` keeps them: removing the term must not
  improve held-out median |ln error| summed over both folds.
- **Held-out proof.** Two blind folds, leave-one-out (×1.33 vs TVL×median)
  and walk-forward by listing date (×1.73) are computed at build time and
  shown on the model page; a deterministic FNV-1a hash placebo must fail
  both the value and odds tests and is excluded from valuation.
- **Odds and verdict.** Token odds are shrunk peer rates (category × age
  band, k = 10, clamped [0.03, 0.95]). EV = implied × odds; the verdict
  ranks by net per hour, (EV − farm cost) ÷ active hours, with a momentum
  gate: 7d < −15% is Watch, 7d < −10% caps at Farm small.
- **Farm plans.** Ten steps per protocol: fresh wallet, a qualifying
  action specific to its category (curator vault deposit, CDP mint,
  basis, perps margin, prediction position, RWA mint, lending
  supply+borrow, DEX LP, bridge…), second surface, points tracking,
  weekly cadence, hold window (30/45/60 days by age), audits, snapshot
  log, claim, exit. Capital is TVL-tiered ($50/$100/$150/$250); gas is
  priced per transaction on the protocol's primary chain.

The dashboard page runs the identical `model.js`, so the integrity strip
on the board recomputes coverage, ranks and board equality in the browser.

## Files

- `main.ts` — entrypoint: snapshot in, outputs out.
- `lib/model.ts` — the radar-4 model (also shipped as `model.js`).
- `dashboard/` — `index.html`, `app.css`, `app.js` (board, detail, model
  sandbox, live, ledger views).
- `vendor/makefun-board.ts` — `buildDossier()` for the judge dossier.
- `check-local.mjs`, `check-dossier.mjs` — local gate mirrors.
- `screenshots/` — board, detail, filtered, model captures.
- `ANALISIS.md` — brief analysis and design rationale. `DESIGN.md` — the
  page's visual system.
