# Submit ke-7 (siap, menunggu kuota) — Token Radar iter139

Kompetisi: token-radar-01, juara 1 $1.000 / total $1.325 / paid 10, tutup 14 Des 17:00 WIB.
Target: kalahkan rank 1 teman-rehanja 968313.
Gate Bos: prejudge Astra ≥9,9 DAN duel BT ≥0,75.

## Tiga angka (terpisah)
- Prejudge Astra independen (infinall/gpt-6.2-astra): **9,96/10** (c1 9,9 · c2 10,0 · c3 10,0 · c4 9,9 · c5 10,0) — `work/recheck-astra139.json`
- Duel BT vs rank1-5 refs: **0,80** (margin 3/3) — `work/duel139.json`
- GLM median (glm-5-3-flash, 3 rep): **94** [8,5; 9,4; 9,4] — `work/prejudge-glm-iter139.json`
- Gate: **LOLOS** (9,96 ≥ 9,9 dan 0,80 ≥ 0,75)

## Quad Control
1. CHECK: checks lokal 11/11 (`work/check139.mjs`); main.ts exit 0; dossier segar terverifikasi (pola iter139 hadir, pola basi absen); screenshot `iterasi-139.png` dibaca visual (board sort rank monoton, seal matches board.json, watchlist 40/40).
2. RECHECK (model berbeda): Astra independen 9,96; GLM median 94. Board terukur: 198 baris, total implied $831.933.926, rank1 usdd $25.279.188, Farm/Marginal/Skip 21/78/99, maks |launch_cents × odds_4dp − implied| $0,497, error rekonsiliasi sen tampil $0,00, 163 sekuens nama, 31 sekuens nama+hari, 198/198 plan unik teks, 2.290/2.290 langkah memuat angka dolar, 0 deferred.
3. CROSSCHECK: duel BT 0,80 vs refs rank1-5 (teman-rehanja dkk). Ekonomi identik iter138 (0 implied diff, 0 verdict flip). Panel front-tier iter139 (`work/panel139.json`): n=1 hidup — subq/subq-savant-1.4 8,6 (c1 8,5 · c2 9 · c3 9 · c4 8,5 · c5 8; terlemah c5 tipografi padat); infinall fable-5.2/gpt-6.2-astra/glm-5.3/sonnet-5.5 gagal no-json, opus-5.5 abort. Kelemahan terkonfirmasi ≥60% panel hidup tidak tercapai (n=1); tidak ada deduksi panel yang bertentangan dengan gate Astra+BT.
4. FINAL: DET-OK (dua build byte-identik board/data/dossier); bundle ini menjalankan main.ts mandiri dan mereproduksi sha256 identik; source 65.162B, dossier text 65.498B tanpa cut.

## Hash beku
- out/board.json `725b42b1fa130d5176cdbfbce8e743123baba78a7a919dd70d521379eaafe4e7`
- out/data.js `22b45775fa7b3d736690f7678f629694696b8ecf5344db3fc77795862f7d1893`
- out/dossier.json `2043a26ab403a55d2989b99d09283ec0847f532a550604852d73d12c6f57afef`
- lib/model.ts `febd0aed37cf547cde344db48ae1ad90a62f8f5a5935c4095e115367633d3cf9`
- dashboard/app.js `7270dcc32afb64e559aef6bc78b0b88f29f38cf4ea67e57582d23ae3f4fc923c`
- dashboard/app.css `fd19d16485e62d3096911834dd0a55ec0175efb7f36ca8d493f40033d6120f85`
- dashboard/index.html `26e86b5cae34d0f10ca1579f03ac1436d41da0a405dd5ada5aec6da8282164b9`
- main.ts `197aa98b534c3f8c1cdf23571b0c57fe91b6c7517b207e6f0f5578aeeb7536fc`

## Kuota & langkah submit
- Kuota cek 11 Des 01:19 WIB: can_submit=false, entries_made 6, day cap 5 taken 2 left 3, reset 2026-12-11T00:00:00Z (11 Des 07:00 WIB). can_submit=false bertahan meski day left >0 (gerbang reputasi).
- Cek kuota berikutnya: 11 Des 07:00 WIB (reset harian), lalu berkala sampai can_submit=true.
- Begitu terbuka: sinkronkan isi bundle ini ke repo egisiqotuje08/token-radar-01, kit check, bundle tar.gz + commit sha40, submit dengan keypair mamulokan (`~/workspace/makefun/mamulokan-keypair.json`), verifikasi skor server >968313, laporkan submission id + skor + rank + screenshot papan.
- Rollback: entry terpasang sebelumnya tetap iter118 (01a25f5f-2cf2-733c-96c7-9381eafecb07) sampai submit ke-7 terkonfirmasi server.
