# Quad Control manifest — Token Radar iter149

Four-stage verification record for this entry (iter149 = 148F
plus route evidence from variants D and E). Every stage names
its evidence; a stage that fails sends the entry back to CHECK.

## 1. CHECK — brief fit and run

- Program runs from the sealed snapshot alone and exits 0.
- Board: 198 ranked rows, watchlist 40/40, ranks 1..198 with
  implied value monotone, lanes summing to 758 scanned.
- Output hashes frozen: board.json c5b69634…, data.js
  5115cabb…, dossier.json 84af3b63… (full hashes in
  check-local.mjs, which also proves two runs identical).
- Local checks: check-local.mjs and check-dossier.mjs pass;
  dashboard source 65,193 B within cap; seal matches.

## 2. RECHECK — independent re-measurement

- Prejudge Astra-ultra two runs: 9,0 and 9,0 (10/9/9/9/8);
  second judge SubQ Savant 1.4: 9,0 (9/9/9/9/9). Reported as
  separate numbers, never merged.
- The entrypoint rewrite reproduced the frozen board, data
  and dossier hashes byte for byte.

## 3. CROSSCHECK — adversarial comparison

- Duel GLM vs rank 1 teman-rehanja (96,8313%): BT 0,500
  (AB wins criterion 1, BA loses criterion 4); pairwise vs
  rank 2 kiencx BT 0,800. Weakest dimension named: detail
  depth against the leader's full-page entry, and frozen
  snapshot evidence (inherent to the kit: the entry runs
  without network).
- Route evidence is measured, not narrated: DefiLlama venue
  rows for 21/21 Farm protocols, GeckoTerminal top-pool depth
  graded RtP169 C3 X8 NM18/198, yields-pool annex; unmeasured
  routes keep Day-1 guards instead of invented venues.

## 4. FINAL CHECK — seal

- Kit check run against the submission commit and bundle;
  result reported per check to the coordinator.
- Gate (prejudge ≥9,9 twice + BT ≥0,75) is NOT met by
  iter149; submission only on the owner's explicit decision
  when quota opens. Rollback: iter139 bundle and commit stay
  intact and submittable.
