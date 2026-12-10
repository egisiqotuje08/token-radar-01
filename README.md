# Token Radar (radar-8 v8c iter117)

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/egisiqotuje08/token-radar-01/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/egisiqotuje08/token-radar-01/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

A pre-token launch radar for make.fun's token-radar-01 bounty. It reads the
sealed snapshot (758 protocols, as of 2026-11-14), ranks the 198 genuine
pre-token protocols by fitted implied value (launch value x token odds),
separates priced/token-recorded lanes, accounts for all 758 in a four-lane
ledger, and gives every ranked protocol a 10-step costed farm plan with a
net-per-hour verdict.

Every model term is fitted on the snapshot and gated by held-out tests
(leave-one-out and walk-forward, fold-sign >= 90% for odds terms). Rejected
terms and 20 noise controls are printed with their scores. The off-list odds
flag is rejected as label leakage even though it improves Brier. Missing
age/growth values are [P25,P75] intervals propagated through the bootstrap,
never point-filled for training. The dashboard recomputes the board in the
browser with the same model code and verifies it against `board.json`,
seal included.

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
- `dashboard/` — evidence-first cover (six cards, integrity strip, term
  ladders), the board above the diagnostics, sortable/filterable lanes with
  explicit sort captions, and a detail drawer per protocol with waterfall,
  odds derivation, verdict math and the 10-step plan. Step costs are shown
  in cents and sum to the fees total. The page recomputes every value with
  the same model code and shows `seal matches board.json` when the
  recomputation agrees.
- `screenshots/` — board, detail, filtered (Farm by net/hour), model
  evidence.
- `dossier.json` — written by `buildDossier` from `vendor/makefun-board.ts`;
  the dashboard source is 64,989 bytes, under the 65,000-byte entry cap and
  the 65,536-byte dossier text cap.

## Model in one paragraph

Lanes: 198 ranked / 128 priced / 288 token-recorded / 144 set aside = 758.
Pricing comps are 92 traded tokens that stand alone. Launch value is TVL x a
fitted multiple; the kept size curve has typical miss LOO x3.27 and
walk-forward x2.106. Token odds are a Platt-calibrated logit capped at 90%,
Brier 0.156/0.179 and AUC 0.843/0.811 on held-out tests; printed P25-P75 /
P10-P90 ranges cover 57%/83% walk-forward against stated 50/80. Odds age is
listed tenure, the snapshot's only tenure field, with +1y stress and no-age
refits printed. Farm verdicts are net of gas, bridge, slippage, borrow and
risk costs on one $8,000 capital basis: Farm 21 / Marginal 79 / Skip 98.
The strongest farm row is MetalX Swap at $87.44/h active. Total implied
value is $831,928,775. Rank 1 is USDD at $25,280,352 (odds 79.3%).
