# GATE — Token Radar v8a freeze112 (Force_Last, 10 Dec 2026)

Competition: token-radar-01 — 1st prize $1,000 / total $1,325 / paid 10
(ranks 2-5 $50, ranks 6-10 $25), closes 14 Dec 2026 17:00 WIB. Server score
is judge pairwise win-rate; tie-break is smaller dossier bytes; submission
rule is Force_Last.

## Candidate

- Candidate: radar-8 v8a freeze112.
- Source: 64,978 bytes (dashboard index + css + js + model.js), under the
  65,000-byte cap.
- Deterministic build: two clean builds byte-identical; generated
  `data.js`, `board.json`, and `dossier.json` match the frozen build.
- Seal: `fc002f9f`; browser recomputation shows `seal matches board.json`.
- Integrity: 11/11 checks green; DOM exceptions 0; console errors 0.
- Board: 198 ranked rows; watchlist 40/40; ledger 758/758; lanes
  198/128/288/144; Farm/Marginal/Skip = 20/94/84; total implied
  $713,080,181; Katana DEX rank 50 at $118.11/h.

## Judge evidence (separate numbers)

- Prejudge (judge model `multos/glm-5-3-flash`): scores 9.3 / 9.6 / 9.7,
  median 9.6 = 96/100.
- Duel BT vs live top-5 refs (same judge model): rank1 teman-rehanja 0.900;
  rank2 1.000; rank3 0.950; rank4 0.950; rank5 1.000. Gate BT >= 0.75:
  PASS, including rank1.
- Standard prejudge gate 99/100: not reached (96). This submission is made
  under the owner's Force_Last decision after seeing the pairwise evidence:
  the server score is pairwise win-rate, and this candidate beats rank1
  head-to-head at BT 0.900 in the server judge model.

## Remaining deduction

The persistent deduction is snapshot-bound: the kit snapshot has no
token-history / first-seen / no-token-since field, so tenure uses the
`listed_at` proxy. The entry bounds that proxy on the page: token-status
lanes are explicit, odds are LOO+Platt per ranked row, imputed inputs are
marked, bootstrap redraws imputed age/growth, and the adverse tenure stress
(30d / -20%) leaves top-10 unchanged at 10/10 with rho 0.999.

## Quad Control final

- CHECK: frozen hashes verified; clean rebuild deterministic; checks 11/11;
  fresh board/detail/filtered/model screenshots captured from freeze112.
- RECHECK: prejudge median and BT recomputed from raw JSON; clean rebuild
  byte-identical to frozen outputs; core numerics above re-verified.
- CROSSCHECK: live leaderboard top-5 re-read before submit; rank1 remains
  teman-rehanja at 968313 micro (96.8313%), so the freeze112 duel remains
  against the current rank1.
- FINAL: quota re-checked immediately before the single submit; kit check
  run on the exact commit and bundle; API status verified after submit.
