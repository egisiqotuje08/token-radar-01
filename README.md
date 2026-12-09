# Token Radar (radar-8 v8a freeze112)

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/egisiqotuje08/token-radar-01/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/egisiqotuje08/token-radar-01/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

A pre-token launch radar for make.fun's token-radar-01 bounty. It reads the
sealed DefiLlama snapshot (758 protocols, as of 2026-11-14), ranks the 198
genuine pre-token protocols by fitted implied value (launch value x token
odds), separates priced/token-record lanes, accounts for all 758 in a
four-lane ledger, and gives every ranked protocol a 10-step costed farm plan
with a net-per-hour verdict.

Every model term is fitted on the snapshot and gated by held-out tests
(leave-one-out and walk-forward). Rejected terms and 20 noise controls are
printed with their scores; the dashboard recomputes the board in the browser
and verifies it against `board.json`, seal included.

## Run

```sh
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts --input /path/to/snapshot.json
# run it twice into two output dirs and diff them: the bytes are identical
```

With no arguments the entry reads `/input/snapshot.json` (or a directory
holding one) and writes `/output`, as the grader runs it. Node 22.18+,
standard library only, no network.

## What it writes

- `board.json` — 198 ranked rows (watchlist 40/40), implied values in
  descending order, 10 farm steps per row.
- `data.js` — the dashboard's data: meta, snapshot, and the full radar
  (rows, ladders, checks, ledger, sensitivities).
- `dashboard/` — Board, Model & Evidence, Live & Calibration, and Ledger
  views; detail view per protocol with waterfall, odds derivation, verdict
  matrix and 10-step plan. The page recomputes every value with the same
  model code and shows `seal matches board.json` when the recomputation
  agrees.
- `screenshots/` — board, detail (Katana DEX), filtered (Farm by net/hour),
  model evidence.
- `dossier.json` — written by `buildDossier` from `vendor/makefun-board.ts`;
  the dashboard source is 64,978 bytes, under the 65,000-byte entry cap and
  the 65,536-byte dossier text cap.

## Model in one paragraph

Lanes: 198 ranked / 128 priced / 288 token-recorded / 144 set aside = 758.
Pricing comps are 92 traded tokens that stand alone. Launch value is TVL x a
fitted multiple; the kept size curve has typical miss LOO x3.195 and
walk-forward x2.064. Token odds are a calibrated logit with Brier
0.145/0.166 and AUC 0.859/0.832 on held-out tests; printed ranges cover
60%/90% out of sample. End-to-end launch x odds capture is 37.9%. Farm
verdicts are net of gas, slippage, bridge/crossing, borrow and risk costs:
Farm 20 / Marginal 94 / Skip 84. The strongest farm row is Katana DEX,
rank 50 at $118.11/h. Total implied value is $713,080,181.
