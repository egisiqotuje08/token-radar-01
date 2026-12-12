[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/egisiqotuje08/token-radar-01/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/egisiqotuje08/token-radar-01/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

# Token Radar

A pre-token launch radar over the frozen DefiLlama snapshot (758 protocols): 198 pre-token
protocols ranked (40 watchlist + off-list ≥$50M + early), 128 priced / 288 live-token / 144
set-aside in separate lanes, each ranked protocol with a costed, timed farm plan.

Plain HTML/CSS/JS reading build-time `data.js`; no network requests. The page shares
`lib/model.ts` with the builder and recomputes the ranking arithmetic live, seal-checked.

## Model — `radar-8`

- Launch value = TVL × category multiplier, fit on 92 comparable launches (Huber; LOO ×3.27, WF ×2.106).
- Token odds: de-leak primary (age, age², family, size, 7d growth, share) — Brier 0.1614/0.1884,
  AUC 0.826/0.783 on 518 peers. Listing terms kept only as labelled ablation (0.1480/0.1738).
- Implied value = launch × odds; 12-month adjustment = implied × P12 (NPMLE timing, n=518).
- Age/growth enter implied value through the odds leg only. 7 rows have imputed age, 2 imputed
  growth; intervals are shown per row, never silent.
- Ranges: P25–75 51% LOO, P10–90 84% (nominal 50/80).

## Farm plans

Each ranked protocol gets 10–14 dated steps (minutes, transactions, costs), a $10 test, staged
$8,000 allocation, scenario table (−50%/base/+50% → net/hour), and a five-state Day-1 checklist
(locate, chain, guard, surface, fund) recording the live pool ID and reward rate before funding.

## Audit

198/198 ranked rows re-derived in-page (max deviation $0.50); 197/197 adjacent pairs monotone;
198/198 verified pre-token, 7 symbol collisions flagged; 758/758 accounted across four lanes.
