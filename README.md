[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/egisiqotuje08/token-radar-01/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/egisiqotuje08/token-radar-01/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

# Token Radar

A pre-token launch radar over the frozen DefiLlama protocol snapshot
(758 protocols, as of 2026-11-14). Every protocol is sorted into one
of four lanes — ranked, priced, token, aside — and the ranked lane
becomes a 198-row board ordered by implied value. All 40 watchlist
slugs sit on the board; protocols whose token already trades never
mix into the ranking. Each ranked row carries a farm plan of 10-14
composed steps with explicit capital, fees, hours, and days, plus a
Farm / Marginal / Skip verdict net of fees.

The dashboard is plain HTML, CSS, and JavaScript. It reads the
`data.js` written at build time, makes no network request, and runs
the very model file the builder ran: the page recomputes the board
and shows a seal that matches `board.json`.

## Value model — `radar-8`

Implied value is launch value times token odds, and both legs are
fit from the snapshot alone:

- Launch value: a size curve over TVL plus category effects, with
  seven-day growth and listed tenure entering under ridge shrinkage
  (lambda 1024). The brief terms were adopted only because
  walk-forward error improved (x2.064 to x1.986; LOO x3.339; joint
  sign stability 0.61). Every candidate term passes a two-test
  held-out gate (leave-one-out / ten-fold plus walk-forward);
  rejected terms are printed with their scores, and twenty noise
  controls fail the same gate.
- Token odds: a logistic model over the priced peers with
  cross-fitted Platt calibration. After fixing a cross-fold feature
  cache leak, the honest scores are Brier 0.1632 / 0.1919
  (ten-fold / walk-forward) and AUC 0.8255 / 0.7825.
- Ranges: stated 50/80, measured 60/80 on walk-forward.

No protocol name is special-cased. An absent token record is
DefiLlama's record, not proof a launch will happen; implied value
is this entry's claim rather than a price or advice.

## Run

```sh
node main.ts --input /path/to/snapshot.json --output out
```

`MAKEFUN_OUTPUT_DIR=out` writes to `out/` instead of `/output`. The
program emits `board.json`, `data.js`, `dashboard/`,
`screenshots/`, and `dossier.json`, and asserts the board's shape
before it finishes: 198 rows, watchlist 40/40, monotone implied
value, lane accounting, odds inside their clamp, and every
integrity check green. Two runs over the same snapshot write
byte-identical outputs.

## Files

- `main.ts` — reads the sealed snapshot, verifies the board, writes all five outputs.
- `lib/model.ts` — the value/odds model and farm-plan derivation; shipped to the page as `dashboard/a-model.js`.
- `dashboard/` — the radar page: sortable, filterable, with a detail view for every row.
- `screenshots/` — four real renders of that page (board, detail, filtered, model).
- `vendor/makefun-board.ts` — the kit's dossier builder.
- `GATE.md` — judge evidence and the Quad Control record for this submission.
- `ANALISIS.md` — brief analysis and the measured numbers behind the candidate.
