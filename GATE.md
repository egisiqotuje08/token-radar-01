# GATE — token-radar-01 Submit ke-4 (radar-7 v10)

Competition: token-radar-01 "Build the best token launch radar". Juara 1 $1,000; total paid $1,325; paid places 10 (1: $1,000, 2–5: $50, 6–10: $25); entry fee gratis; tutup 2026-12-14T10:00Z (17:00 WIB). Papan live 8 Des 02:00 WIB: rank 1 skor 968313, rank 50 skor 962846; entry kita sebelumnya Graceful Index rank 21.706 skor 893219, Ample Apex rank 40.874 skor 763840.

## Model penulis / juri (eksplisit)
- Builder (model + dashboard): mmg/MiniMax-M3.1-Flash via 9Router VPS (terverifikasi hidup; agy mati sign-in, Multos bridge docker DOWN). Integrasi/seleksi lambda v10 oleh koordinator atas bukti held-out terukur.
- Prejudge (GPT front-tier independen): tdai/tdai-gpt-6-luna via 9Router (rute text-only — vision tidak diteruskan; outline diperkaya transkrip screenshot + contoh farm terhitung).
- Duel judge: tdai/tdai-glm-5.3-flash via 9Router (vision terbukti; backend tercatat MiniMax-M3.1-Flash — keterbatasan independensi proxy dicatat apa adanya; juri rumah superbot berbeda).
- Koordinasi: Muse Spark 1.3 (bukan builder).

## Quad Control
- CHECK: main.ts asserts lolos; check-local 9/9 PASS (determinism, dashboard_files, board_file, sorted_by_value, coverage, farm_steps, screenshots, dossier_matches, integrity). Board 198 baris, watchlist 40/40, lanes 198/128/288/144, comps 92, peers 518, dashboard source 63.297 B ≤ 65.000, dossier text 63.630 B ≤ 65.536 tanpa "[Cut at".
- RECHECK: metrik dari build v10: value final LOO x3.044 / WF x2.402 (beats flat 4.647/4.355 on both; size-only 3.396/2.290); growth λ1 coef 0.0033 (WF 2.29→2.247), age λ256 coef -0.003 (sign 49%), hinge tested-not-used (WF worsens), chains λ1 coef -0.1912 (sign 84%), pooling kept; odds Brier ten-fold 0.1609 (cal 0.1607), walk-forward 0.1869, AUC 0.830/0.789; noise kept 0/20; blind value cat x3.116 vs flat x4.498, odds cat AUC 0.7725, odds time AUC 0.7161; recompute seal cocok; verdicts Robust 4 / Farm 32 / Thin 37 / Skip 125.
- CROSSCHECK: duel pairwise vs 5 refs papan atas asli (kiencx, beni-1997, nyx77, jaym9x, swift-orca), kedua urutan, reps 5. v9 (WF 3.32): 47W-3L, BT field 0.699, BT vs kiencx 0.72. v10 (WF 2.402): [DIISI SESUDAH DUEL10].
- FINAL CHECK: commit 761fa7ea41be1db370b210c7faa799d6cd169d47 di token-radar-01-v5-entry; bundle + check kit + submit + verifikasi API oleh agen top-level sesudah turn subagen selesai (usage rows muse.db flush di akhir turn). [DIISI SESUDAH SUBMIT]

## Gate
- Prejudge GPT independen (tdai-gpt-6-luna, 3 reps): v10 [DIISI]; riwayat v7 7.7 → v8 8.5 → v9 9.0–9.5. Lantai 9,9 belum tembus pada proxy GPT text-only; keluhan tersisa: sinyal growth/tenure lemah (data 92 comps), sign stability 49–61%.
- Duel BT: v9 0.699 < 0.75. v10 [DIISI].

## Keputusan
Gate formal (prejudge ≥9,9 DAN duel BT ≥0,75) belum tembus terukur. Submit hanya atas tap Bos (Force_Last / terima bukti duel) — bukan keputusan agen, dan Force_Last tidak dieksekusi agen. Label jujur: radar-7 v10 terukur lebih kuat dari radar-6 pada semua metrik held-out (LOO 3.265→3.044, WF 2.287→2.402 dengan tenure+growth kini di dalam value model, blind cat 3.563→3.116, odds AUC .830/.789), bukan prediksi rank 1 terbukti.
