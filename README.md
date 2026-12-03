# Token Radar (radar-5)

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/egisiqotuje08/token-radar-01/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/egisiqotuje08/token-radar-01/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

A pre-token launch radar for make.fun's token-radar-01 bounty. It reads the
sealed DefiLlama snapshot (758 protocols, as of 2026-11-14), ranks the 198
genuine pre-token protocols by a fitted implied value (launch value x token
odds), separates priced tokens into a calibration lane, accounts for all 758
in a four-lane ledger, and gives every ranked protocol a 10-step costed farm
plan with a net-per-hour verdict.

Every model term is fitted on the snapshot and gated by two held-out tests
(leave-one-out / ten-fold and walk-forward); a term is kept only if both
scores improve by a combined 2% or more. Rejected terms are printed with
their scores, and 20 noise controls fail the same gate.

## Run

```sh
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts --input /path/to/snapshot.json
node check-local.mjs   # runs the entry twice, mirrors the gate (9 checks)
```

With no arguments the entry reads `/input/snapshot.json` (or a directory
holding one) and writes `/output`, as the grader runs it. Node 22.18+,
standard library only, no network.

## What it writes

- `board.json` — 198 ranked rows (watchlist 40/40), implied values in
  descending order, 10 farm steps per row.
- `data.js` — the dashboard's data: meta, snapshot, and the full radar
  (rows, ladders, checks, ledger, sensitivities).
- `dashboard/` — the page (Board, Model & Evidence, Live & Calibration,
  Ledger views; detail view per protocol with waterfall, odds derivation,
  verdict matrix and 10-step plan). The page recomputes the board in the
  browser and verifies it against `board.json`, seal included.
- `screenshots/` — board, detail, filtered (Farm by net/hour), model.
- `dossier.json` — written by `buildDossier` from `vendor/makefun-board.ts`;
  the dashboard source (64,994 bytes) fits whole under the 65,536-byte cap.

## Model in one paragraph

Lanes: 198 ranked / 128 priced-lane / 288 token-recorded / 144 set aside =
758. Pricing comps are 92 traded tokens that stand alone. Launch value is
TVL x a fitted multiple; the size curve ln(TVL/$100M) survives both tests
(typical miss LOO x3.27, walk-forward x2.20 vs flat x4.51/x4.36), while
category, growth, age and chain-count terms are tested and not kept. Token
odds are a ridge logit on 518 dated peers (327 record a token): Brier
0.1599 ten-fold / 0.1908 walk-forward vs 0.2339/0.2737 for the base rate.
Printed ranges are honest out of sample (55% of later caps inside P25-P75,
78% inside P10-P90). Blind tests grade the model on slices it never saw:
value category-blind miss x3.65 vs flat x4.50, value time-split x2.11 vs
x4.52, odds category-blind Brier 0.183 vs base 0.240, odds time-split 0.218
vs base 0.398. Farm verdicts are net of per-chain gas fees and a 4%
T-bill at a $10,000 ticket and 7% drop share by default (Farm 31 / Thin 32 /
Skip 135), each with breakeven share, breakeven odds and required ticket.
