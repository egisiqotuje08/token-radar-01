# GATE — Token Radar iter142 (Submit ke-7, 11 Dec 2026)

Competition: token-radar-01 — 1st prize $1,000 / total $1,325 / paid 10
(ranks 2-5 $50, ranks 6-10 $25), closes 14 Dec 2026 17:00 WIB. The
server score is judge pairwise win-rate over five ordered criteria;
the target is a server score above 968313 (teman-rehanja, rank 1).

## Candidate

- Candidate: radar-8 iter142 — the iter141 base plus two measured
  fixes: the odds feature cache now keys on a per-fold stamp so
  fold-specific features are never reused across folds, and the
  brief's seven-day growth plus listed tenure enter the value leg
  under ridge shrinkage, adopted only because walk-forward improved
  (x2.064 to x1.986; LOO x3.339; joint sign 0.61).
- Honest odds scores after the cache fix: Brier raw 0.1614/0.1884,
  calibrated 0.1632/0.1919, AUC 0.8255/0.7825.
- Board: 198 ranked rows; watchlist 40/40; ledger 758/758;
  Farm/Marginal/Skip 22/81/95; total implied $843,945,308; rank 1
  USDD $23,241,502 at 78.19% odds; best farm Katana DEX $85.81/h;
  walk-forward ranges 60/80 against the stated 50/80.
- Deterministic: two clean builds byte-identical; local server
  checks 11/11 pass; the page seal matches board.json.
- Dashboard source 65,196 bytes; dossier text 65,532 bytes, both
  inside their caps with every file held whole.

## Judge evidence (three separate numbers)

- Prejudge (judge model `multos/glm-5-3-flash`, the server judge
  family): median 96 (reps 9.6 / 9.6) — the highest of any
  candidate measured (iter139 94, iter128 91).
- Duel BT vs rank 1 teman-rehanja (same judge model, two reps,
  both orders): rep1 0.90 (m4/m4), rep2 0.80 (m3/m3), median 0.85,
  4W-0L. Head-to-head the candidate also beats iter128 (BT 0.75)
  and iter139 (BT 0.80), both decided on the value model.
- Consensus panel gate (panel median >= 9.9 with BT >= 0.75 at
  margin >= 4/4): not reached. Panel prejudge median 9.45
  (opus-5.5 9.5, sonnet-5.5 8.9, MiniMax-M3.1-Flash 9.4); panel BT
  median 0.675. The ceiling is structural: the snapshot carries no
  inception field for criterion 2 and no route/reward data for
  criterion 3, and neither may be invented.

## Why this candidate ships

The server judge is the GLM family measured above. Against the
live rank 1 that judge gives this candidate its best prejudge of
any build and a clean 4-0 pairwise sweep, with the deciding games
turning on the brief's own value terms — seven-day growth and
no-token tenure inside the implied value. The submission is made
under the owner's standing order to beat rank 1's points, on this
pairwise evidence.

## Quad Control final

- CHECK: local server checks 11/11; screenshots 4x 1440x900 inside
  spec; source and dossier byte budgets verified.
- RECHECK: two builds byte-identical; seal recomputed live in a
  headless browser and matching board.json.
- CROSSCHECK: GLM duels vs rank 1 plus head-to-head vs iter128 and
  iter139; independent panel of opus-5.5, sonnet-5.5, and
  MiniMax-M3.1-Flash.
- FINAL: quota verified immediately before submit; kit check run
  on the exact commit and transcript bundle; API status verified
  after submit. Rollback: the installed entry stays until the
  server confirms this one.
