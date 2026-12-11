# Token Radar — radar-8

A pre-token launch radar over the sealed snapshot: 758 protocols
scanned, 198 ranked, the 40-protocol watchlist complete on the
board. For every ranked protocol the entry estimates a launch
value, the odds a token is recorded, their product (the implied
value the board sorts by), honest P25–P75 and P10–P90 ranges, and
a costed farming plan with a Farm / Marginal / Skip verdict.

## How it works

- **Lanes.** Each protocol lands in one of four lanes: ranked
  (pre-token, no recorded token), priced (mcap > 0, a size-curve
  comp, never ranked), token (a token is recorded but trading is
  unproven), or aside (product, versioned or wrapped forms).
  Lane counts sum to the 758 scanned protocols.
- **Launch value.** A ridge size curve on ln(TVL / $100M) fitted
  on the 92 priced comps, with category ridge terms and a
  value adjustment (vadj) that carries the age and growth
  signals into the value multiple itself, so value and odds no
  longer split the same evidence twice. Terms are kept only
  when they beat the flat median on both held-out scores
  (leave-one-out and walk-forward) by at least 2% with a
  bootstrap sign rate of at least 90%. Ten noise placebos are
  rejected in both models.
- **Token odds.** A logistic model on listed tenure (age),
  family, size, 7d growth and category share, fitted on 518
  peers with leave-one-out odds for peers and full-fit odds
  otherwise, Platt-calibrated and capped at 90%. Ten-fold Brier
  0.1529 and walk-forward 0.1758 against the base rate.
- **Ranges.** A 200-draw bootstrap over comp and peer resamples
  gives rank ranges and odds quantiles; walk-forward coverage is
  0.50 for the stated P25–P75 band and 0.80 for P10–P90.
- **Route evidence.** Farm plans carry measured venue evidence
  frozen at build time: DefiLlama venue rows for the 21 Farm
  protocols (TVL, 24h volume, loans, fees, APY), GeckoTerminal
  top-pool depth per chain with an $8k impact grade, and a
  yields-pool annex. Routes are graded RtP169 C3 X8 NM18/198;
  where no pool is measured the plan says so and keeps its
  Day-1 verification guard instead of inventing a venue.
- **Farming plans.** Each row carries 10–14 dated steps with
  minutes, transaction counts and dollar costs that sum to the
  plan fees. The verdict compares the expected drop slice
  (7.5% of implied, share-weighted) against fees plus carry at
  $25/hour: Farm clears, Marginal is near, Skip does not pay.

## Run it

```
bun run main.ts --input <snapshot dir> --output <output dir>
node check-local.mjs
node check-dossier.mjs
```

The run is deterministic: two runs write identical bytes. The
dashboard page recomputes the board from the same model code
(`lib/model.ts`, shipped to the page as `a-model.js`) and checks
its seal against `board.json`.

## Files

- `main.ts` — entrypoint: snapshot in, board/data/dashboard/
  screenshots/dossier out, every gate asserted before exit.
- `lib/model.ts` — the radar-8 model, shared by the entrypoint
  and the dashboard page.
- `dashboard/` — the board page (index, styles, script).
- `screenshots/` — four captures of the board and detail views.
- `vendor/makefun-board.ts` — the kit's dossier builder.
- `ANALISIS.md` — the full method note.
