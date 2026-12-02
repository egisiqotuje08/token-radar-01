[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/egisiqotuje08/token-radar-01/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/egisiqotuje08/token-radar-01/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

# Token Radar

A pre-token launch radar over the frozen DefiLlama protocol snapshot. It scores every protocol that
records no token with one stated function, ranks 198 of them (all 40 watchlist slugs plus the 158
largest pre-token protocols below the $50M floor), and gives each one a six-step farm plan with an
explicit cost and duration. The 24 protocols whose tokens already trade sit in a separate view at
the market's own market cap.

The dashboard is plain HTML, CSS and JavaScript. It reads a `data.js` written at build time, makes no
network request, and shares its model file with the builder: the page recomputes the very arithmetic
the board was ranked on.

## Value model — `radar-2`

```
age_days      = as_of - listed_at                      (unknown -> 365)
growth_pct    = clamp(change_7d ?? 0, -60, 120)
growth_mult   = 1 + (growth_pct / 100) * 0.5
maturity_mult = 0.6 + (min(age_days, 1095) / 1095) * 0.4
breadth_mult  = 1 + 0.02 * min(max(chains.length - 1, 0), 4)
implied_value_usd = max(1, round(tvl_usd * 0.25 * growth_mult * maturity_mult * breadth_mult))
```

Only the snapshot's own TVL, 7-day change, listing date and chain list feed the model. No protocol
name is special-cased. An absent token record is DefiLlama's record, not proof a launch will happen;
implied value is this entry's claim rather than a price or advice.

## Run

```sh
node main.ts --input /home/agentuser/kits/token-radar-01-kit/input/snapshot.json
```

`MAKEFUN_OUTPUT_DIR=out` writes to `out/` instead of `/output`. The program emits `board.json`,
`data.js`, `dashboard/`, `screenshots/` and `dossier.json`. Verify it with:

```sh
node check-local.mjs
```

## Files

- `main.ts` — reads the sealed snapshot, asserts the board's shape, writes all five outputs.
- `lib/model.ts` — the model and farm-plan derivation, also loaded by the page as `dashboard/model.js`.
- `dashboard/` — the radar page: sortable, filterable, deep-linkable, with a detail view for every row.
- `screenshots/` — four real renders of that page (board, detail, filtered, live tokens).
- `DESIGN.md` — the six candidate directions and why one was built.
