# Quad Control manifest — Token Radar iter139

Four-stage verification record for this entry. Every stage names
its evidence; a stage that fails sends the entry back to CHECK.

## 1. CHECK — brief fit and run

- Program runs from the sealed snapshot alone and exits 0.
- Board: 198 ranked rows, watchlist 40/40, ranks 1..198 with
  implied value monotone, lanes summing to 758 scanned.
- Output hashes frozen: board.json 725b42b1…, data.js
  22b45775…, dossier.json 2043a26a… (full hashes in
  check-local.mjs, which also proves two runs identical).
- Local checks: check-local.mjs and check-dossier.mjs pass.

## 2. RECHECK — independent re-measurement

- Fresh prejudge runs of the frozen bundle were taken before
  submission; scores are reported to the coordinator as three
  separate numbers (prejudge, duel BT, gate), never merged.
- The entrypoint was rewritten in a recorded session and the
  run reproduced the frozen board, data and dossier hashes
  byte for byte, proving the rewrite changed no output.

## 3. CROSSCHECK — adversarial comparison

- Duel against the live rank 1 (teman-rehanja, 96.8313%):
  pairwise BT recorded separately from prejudge.
- Weakest dimension named: route feasibility for farm steps is
  a snapshot-based preflight (the snapshot carries no pool,
  contract or reward fields), so plans state Day-1 checks and
  abort guards instead of inventing venues.

## 4. FINAL CHECK — seal

- Kit check run against the submission commit and bundle;
  result reported per check to the coordinator.
- Submission only when the account quota opens and the gate
  decision is made; the submitted commit is the one named in
  the submission record.
