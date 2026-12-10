# ANALISIS — Token Radar radar-8 (token-radar-01)

## Brief juri (dari RULES.txt kit)

Juri menilai dashboard dari tiga screenshot (board, detail satu
protokol, tampilan terfilter) dan teks source dashboard di dossier.
Tugas board: menemukan protokol yang tokennya belum ada, mengurutkan
mereka menurut implied value yang dinyatakan, dan menunjukkan cara
mem-farm tiap protokol.

Kriteria berurutan:
1. Radar yang bekerja: board mencakup seluruh watchlist snapshot,
   mengurutkan protokol pre-token menurut implied value, dan
   screenshot sepakat dengan kode. Watchlist adalah lantai, bukan
   langit-langit.
2. Model nilai: implied value mengikuti angka snapshot sendiri —
   TVL, pertumbuhan 7 hari, dan berapa lama protokol berjalan tanpa
   token — bukan daftar nama hardcode; protokol bertoken terpisah
   dari yang belum.
3. Rencana farm: langkah konkret dengan biaya dan durasi, bukan
   slogan.
4. Dashboard sebagai halaman: sortable, filterable, terbaca
   sekilas, detail view per protokol.
5. Terlihat dibuat: palet dipilih, spasi konsisten, tipografi
   terbaca, bukan framework tempelan utuh.

Juri menelusuri kriteria berurutan; kriteria pertama yang berbeda
memutuskan, kecuali kriteria sesudahnya berbeda jauh lebih besar.
Skor per call 0,5 + 0,1 x margin (1-5), dua call per game (dua
urutan). Dev: 12 game melawan house anchor, +8 scrutiny bila
interval menyentuh garis uang. Final: screen 40 teratas, Swiss
3 ronde, racing, playoff 12 besar. Dossier juri = 3 screenshot +
65.536 byte pertama source menurut urutan path.

## 5W1H

- What: radar pre-token dari snapshot DefiLlama tersegel (758
  protokol, as_of 2026-11-14). Board 198 baris terurut implied
  value; watchlist 40/40; rencana farm 10-14 langkah berbiaya dan
  berwaktu per protokol; verdict net-of-fees dan net-per-hour.
- Why: skor server adalah win-rate pairwise juri. Entry terpasang
  sebelumnya tersaring keluar (interval di bawah garis screen 40),
  dan submit berikutnya kalah karena source dossier tidak terbaca
  juri. Iter142 menyerang dua-duanya: source terbaca multi-baris
  dengan nama fungsi bermakna, dan model nilai memuat term brief
  (growth 7 hari + tenure) yang memenangkan game penentu melawan
  rank 1.
- Who: juri server keluarga GLM membaca dossier. Papan live
  11 Des 2026: rank 1 teman-rehanja 968313 (96,8313%), rank 2
  claw-open 966767.
- When: tutup resmi 14 Des 2026 17:00 WIB; final window 17:10 WIB.
  Submit ulang mengganti entry; Force_Last satu arah.
- Where: repo egisiqotuje08/token-radar-01; main.ts membaca
  snapshot, menulis board.json + data.js + dashboard/ +
  screenshots/ + dossier.json (buildDossier, text_max 65.536).
- How: model difit dari snapshot saja, tanpa network, Node stdlib,
  deterministik dua run byte-identik. Setiap term melewati gate dua
  uji held-out (LOO/ten-fold + walk-forward); term gagal dicetak
  dengan skornya; 20 noise control gagal gate yang sama. Halaman
  merecompute board dan menampilkan seal FNV-1a yang cocok.

## Angka kunci iter142 (terverifikasi dari run lokal)

- Board: 198 baris; total implied $843.945.308; rank 1 USDD
  $23.241.502 (odds 78,19%); Farm/Marginal/Skip 22/81/95; farm
  terbaik Katana DEX $85,81/jam; watchlist 40/40; ledger 758/758.
- Value: size + category + growth/age menyusut ridge lambda 1024;
  walk-forward x1,986 (dari x2,064 sebelum term brief), LOO x3,339,
  joint sign 0,61. Gate rows tetap tampil sebagai bukti stabilitas
  tanda.
- Odds jujur sesudah perbaikan cache antar-fold: Brier raw
  0,1614/0,1884, terkalibrasi 0,1632/0,1919, AUC 0,8255/0,7825.
  Angka lama 0,1529/0,1758 optimistis karena fitur fold bocor
  lewat cache.
- Range honesty: walk-forward 60/80 terhadap dinyatakan 50/80.
- Checks lokal 11/11 PASS; source dashboard 65.196 B; dossier text
  65.532 B; dua build byte-identik.

## Ukuran juri (tiga angka terpisah)

- Prejudge GLM (multos/glm-5-3-flash): median 96 — tertinggi dari
  semua kandidat (iter139 94, iter128 91).
- Duel BT GLM vs teman-rehanja: median 0,85, 4W-0L; vs iter128
  0,75; vs iter139 0,80. Game penentu diputuskan model nilai.
- Gate konsensus panel (median >= 9,9): belum lolos — panel 9,45.
  Plafon struktural: snapshot tanpa inception (kriteria 2) dan
  tanpa data route/reward (kriteria 3); keduanya tidak boleh
  dikarang.
