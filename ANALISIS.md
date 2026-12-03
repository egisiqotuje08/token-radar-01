# ANALISIS — Token Radar radar-5 (token-radar-01)

## Brief juri (dikutip persis dari RULES.txt kit)

"You are the judge of make.fun's best token launch radar bounty... Each entry
is a dashboard: three screenshots of it (the board, a protocol's detail view
and a filtered view) and the dashboard's source text, read from its dossier.
The board's job is to find protocols whose token does not exist yet, rank
them by an implied value, and show a reader how to farm each one."

Kriteria berurutan:
1. A working radar: the board covers every protocol on the snapshot's
   watchlist, ranks the pre-token ones by an implied value it states, and
   the screenshots and the code agree; a screen with no data or code behind
   it counts for nothing. The watchlist is the floor, never the ceiling.
2. The value model: the implied value follows from the snapshot's own
   figures, the protocol's TVL, its seven-day growth and how long it has
   run with no token, and not from a hardcoded list of names; the board
   separates protocols whose token already trades from those still to come.
3. Farm plans: each protocol's plan gives concrete steps with what they
   cost and how long they take, not slogans.
4. The dashboard as a page: sortable and filterable, readable at a glance,
   with a detail view for each protocol.
5. It looks made: a chosen palette, consistent spacing, type that reads,
   not a framework pasted wholesale.

"Go through the criteria in order, find the first one where they differ, and
let that decide unless a later one differs by much more." Skor per call
0,5 + 0,1 x margin (1-5), 2 call per game (dua urutan). Dev: 4 anchor + 8
game adaptif (+8 scrutiny bila interval menyentuh money line). Final:
screen place 40 -> Swiss 3 ronde -> racing -> playoff 12.

## 5W1H

- What: radar pre-token dari snapshot DefiLlama tersegel (758 protokol,
  as_of 2026-11-14). Board 198 baris terurut implied value = launch value x
  token odds; watchlist 40/40; rencana farm 10 langkah berbiaya/berwaktu
  per protokol; verdict net-of-fees + net-per-hour.
- Why: entry berdiri (Submit ke-2, radar-4) rank dev 7.885/24.540 skor
  893219, gap 73.548 ke #1 (966767). Celah vs papan atas: odds, integrity,
  net-per-hour, CSV. Radar-5 menutup keempatnya dan mengalahkan angka
  held-out papan atas pada dua uji.
- Who: juri AI make.fun membaca dossier (screenshot + source <=65.536 B).
  Lawan papan atas live 3 Des 2026: kiencx 966767, beni-1997 966767,
  nyx77 965208, jaym9x 965208, swift-orca-68-9468 965208.
- When: deadline 14 Des 2026 17:00 WIB; final s.d. 15 Des 05:10 WIB.
  Maks 5 submit/hari, Force_Last.
- Where: repo egisiqotuje08/token-radar-01; program main.ts membaca
  /input/snapshot.json, menulis /output/board.json + data.js + dashboard/
  + screenshots/ + dossier.json (buildDossier, text_max 65.536).
- How: model difit dari snapshot saja (tanpa network, Node stdlib,
  deterministik dua run byte-identik). Setiap term melewati gate dua uji
  held-out (LOO/ten-fold + walk-forward, gabungan >=2%); term gagal dicetak
  dengan skornya; 20 noise control gagal gate yang sama. Integrity strip
  recompute board di browser + seal FNV-1a.

## Angka kunci radar-5 (terverifikasi dari run lokal)

- Lanes 198 ranked / 128 priced-lane / 288 token / 144 aside = 758.
  Comps harga 92. Peers odds 518 (327 bertoken).
- Value: size curve kept, miss LOO x3,27 / WF x2,20 vs flat x4,51/x4,36.
  Category/growth/age/chains diuji, tidak dipakai, dicetak.
- Odds: Brier ten-fold 0,1599 / WF 0,1908 vs base 0,2339/0,2737;
  71% peers baru dipanggil benar (WF) vs 56% base.
- Range honesty: WF 55% di P25-P75 (dinyatakan 50%), 78% di P10-P90 (80%).
- Board: total implied $786.101.727; rank 1 USDD $22.444.923 (odds 69%);
  Farm 31 / Thin 32 / Skip 135 pada tiket $10.000, drop 7%, T-bill 4%;
  terbaik Katana DEX $132,51/jam.
- Gate lokal 9/9 PASS; source dashboard 63.604 B; dossier 878.863 B;
  runtime run <35 dtk (batas 120 dtk).
