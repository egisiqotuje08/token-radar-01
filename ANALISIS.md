# token-radar-01 — analisis brief dan keputusan desain (radar-4)

Dokumen ini merangkum pembacaan brief kompetisi sampai habis, pemetaan
kriteria juri ke perilaku entry, dan bukti angka yang menopang desain
radar-4. Sumber: `RULES.txt` dan `competition.yaml` di kit token-radar-01,
snapshot tersegel (758 protokol, watchlist 40), dan output run entry ini.

## Brief dalam satu halaman

Kompetisi meminta dashboard radar peluncuran token: program `main.ts`
membaca `/input/snapshot.json`, menulis board terurut ke
`/output/board.json`, data dashboard ke `/output`, menyalin `dashboard/`
dan `screenshots/`, lalu menulis `/output/dossier.json` lewat
`buildDossier`. Snapshot adalah data DefiLlama yang dibekukan: tiap
protokol punya tepat sepuluh field (`slug`, `name`, `category`, `chains`,
`tvl_usd`, `change_7d`, `mcap_usd`, `listed_at`, `gecko_id`, `symbol`);
watchlist berisi 40 protokol ber-TVL ≥ $50M yang tidak mencatat token dan
bukan produk wrapped/staked/bridged dari token yang sudah berdagang.
Watchlist adalah lantai, bukan plafon: board wajib memuat 100–4.000 baris
sehingga minimal 60 baris berasal dari luar watchlist. Hadiah $1.325 untuk
10 tempat ($1.000 / $50×4 / $25×5), deadline 14 Desember 2026 17:00 WIB,
Force_Last, maks 5 submit/hari dan 10 total, tanpa entry fee.

Yang dinilai juri bukan board.json mentah, melainkan dossier: tiga
screenshot (board, detail satu protokol, tampilan terfilter) ditambah teks
source dashboard (≤ 65.536 byte). Setiap keunggulan karena itu harus
terlihat di screenshot dan terbaca di source.

## Kriteria juri (urutan menentukan)

1. **Radar yang bekerja** — board mencakup seluruh watchlist, mengurutkan
   protokol pre-token menurut implied value yang dinyatakan, dan
   screenshot konsisten dengan kode; layar tanpa data/kode di belakangnya
   tidak bernilai. Watchlist adalah lantai, bukan plafon.
2. **Model nilai** — implied value mengikuti angka snapshot sendiri (TVL,
   pertumbuhan 7 hari, lama berjalan tanpa token), bukan daftar nama
   hardcoded; protokol yang tokennya sudah berdagang dipisah dari yang
   belum.
3. **Rencana farming** — tiap protokol punya langkah konkret dengan biaya
   dan durasi, bukan slogan.
4. **Dashboard sebagai halaman** — bisa diurutkan dan difilter, terbaca
   sekilas, ada detail per protokol.
5. **Terlihat dibuat** — palet terpilih, spacing konsisten, tipografi
   terbaca, bukan framework tempelan.

Juri membandingkan dua entry, menelusuri kriteria berurutan, dan membiarkan
kriteria pertama yang berbeda memutuskan kecuali kriteria berikutnya
berbeda jauh lebih besar. Setiap game adalah dua call (urutan ditukar),
skor call = 0,5 + 0,1×margin (1–5). Heat dev: 4 anchor + 8 game adaptif
melawan 7 house member; interval high mencapai money line memicu 8 game
scrutiny (total 20). Final: screen di place 40, Swiss 3 ronde, racing di
batas hadiah, playoff 12 entry; rank dari win rate Bradley–Terry, tie
persis dimenangkan head-to-head playoff, lalu dossier lebih kecil, lalu
receipt lebih awal.

## Gate teknis (7 baris, semua wajib)

`dashboard_files` (index + css + js, ≤400 file/4MiB, tanpa alamat
http/https di atribut/CSS/import), `board_file` (100–4.000 baris, slug
dari snapshot, implied positif ≤1e14, tidak semua sama),
`sorted_by_value` (rank 1..N unik, implied tidak naik mengikuti rank),
`coverage` (watchlist 40/40), `farm_steps` (3–12 string 20–600 karakter
per baris), `screenshots` (3–4 PNG/JPEG ≤512KiB, sisi panjang ≤1440, sisi
pendek ≥800), `dossier_matches` (dossier byte-identik hasil
`buildDossier`, ≤1,5MiB, teks ≤65.536 byte). Program berjalan dua kali
harus byte-identik, Node 22 stdlib, tanpa network, 120 detik.

## Keputusan desain radar-4

### Kriteria 1 — cakupan penuh dan bisa diaudit

Snapshot dibagi empat lane dari field-nya sendiri: **ranked** (198
protokol yang tidak mencatat token dan bukan produk: kategori Bridge /
Canonical Bridge / Liquid Staking / Liquid Restaking / Restaked BTC / CEX
dikesampingkan, nama berversi, ber-kata wrapped/staked/staking, atau
berawalan nama exchange juga dikesampingkan), **live** (129 token
berdagang bermcap tercatat, 128 di antaranya comps kalibrasi bermcap
positif), **token** (287 mencatat token tanpa mcap), **aside** (144
produk/versioned dengan alasan tertulis). Watchlist 40/40 terflag di
board; 20 protokol di atas floor yang tidak masuk watchlist tetap
ter-rank dan terlabel "≥$50M off house list"; sisanya di bawah floor
terlabel apa adanya. Ledger menampilkan ke-758 protokol dengan alasan
lane masing-masing, dan integrity strip di board menghitung ulang di
page: watchlist 40/40, rank monoton 1..198, recompute page == board
198/198, ledger 758/758.

### Kriteria 2 — model ter-fit, teruji held-out, ada kontrol placebo

- **Core ter-fit.** OLS ln(mcap) ~ ln(TVL) atas 128 comps live:
  a = 6,965, b = 0,522, R² = 0,194. Bukan konstanta arbitrer.
- **Penyesuaian kategori.** Median mcap/TVL per kategori, di-shrink
  (k = 8) ke median global 0,214, di-clamp [0,5; 2,0]; kategori tanpa
  comps mendapat pengali 1 dan ditandai "no comps" di waterfall.
- **Term ber-gate.** Growth (bobot 0,35 atas change_7d ter-clamp
  −50…100), maturity (0,70 → 1,00 selama 1095 hari sejak listed_at;
  tanggal tidak diketahui memakai 365 hari), breadth (+0,02 per chain
  tambahan, maks 4). Setiap term hanya berlaku bila ablation-nya pada
  dua fold held-out tidak memperbaiki median |ln error| gabungan
  (`termTests()`); term yang gagal gate dinetralkan di `valuation()`.
- **Bukti held-out.** Dua fold buta A→B dan B→A, leave-one-out
  (multiplier ×1,33 melawan baseline TVL×median) dan walk-forward
  menurut tanggal listing (×1,73; 65 evaluasi dari 95 comps bertanggal,
  train minimum 30). Angka-angkanya tampil di halaman model, bukan
  sekadar klaim judul.
- **Kontrol placebo.** Fitur hash FNV-1a(slug) di [−1,1] dan 5 bucket
  dijalankan pada split buta yang sama untuk nilai dan odds; placebo
  gagal di keduanya (RMSE di atas baseline dan core+placebo lebih buruk
  dari core; AUC odds < 0,52 dan Brier di atas baseline) sehingga
  ditolak dan tidak pernah masuk valuasi.
- **Odds token (sekunder).** Rate peer ter-shrink (k = 10): rate kategori
  × rate band umur ÷ rate global 0,549, clamp [0,03; 0,95], dilabeli
  jujur sebagai cross-sectional peer rate. EV = implied × odds hanya
  untuk verdict, bukan ranking. Token live tidak pernah di-rank; mereka
  tampil terpisah sebagai comps kalibrasi (top 24 menurut mcap).

Waterfall per protokol memperlihatkan rantai dolarnya: TVL → fitted core
→ kategori → growth → maturity → breadth, lengkap dengan field snapshot
yang dipakai tiap langkah.

### Kriteria 3 — rencana farming berbiaya

Sepuluh langkah per protokol: wallet baru, aksi kualifikasi spesifik
kategori (deposit vault kurator, mint CDP di bawah 40% LTV, posisi basis
delta-neutral, margin perps ter-hedge, posisi prediction market, mint
RWA, supply+borrow lending, LP dua sisi DEX, bridge + aplikasi native,
mint stablecoin), permukaan kedua, pelacakan points, cadence mingguan,
jendela hold (30 hari established, 45/60 hari protokol muda), audit
mingguan, log snapshot, klaim, dan exit + revoke. Modal bertingkat
menurut TVL ($50 / $100 / $150 / $250 pada ≥$5B), gas dihargai per
transaksi pada chain utama protokol (Ethereum $2,50, L2 $0,05, Solana
$0,01, BNB $0,08, POL $0,02, AVAX $0,10, default $0,25), total modal +
gas + menit aktif + hari hold tertera. Verdict dari net per hour =
(EV − total biaya) ÷ jam aktif: top quartile Net/hr dengan 7d ≥ −10%
adalah Farm now; Net/hr top 60% atau rank ≤ 50 adalah Farm small; 7d <
−15% adalah Watch; sisanya Speculative. Risk flags: TVL falling
(7d < −10%), young (<180d), single-chain, growth unreported, listing
date unknown.

### Kriteria 4 — halaman yang bisa dipakai

Sort 9 kunci, filter pencarian/kategori/chain/verdict/watchlist, detail
per protokol (waterfall, derivasi odds, sensitivitas "what moves this
value" termasuk TVL ±10%, timeline farming), pin compare maks 3 dengan
sel terbaik terhighlight, sandbox slider (bobot growth, rentang maturity,
skala kategori, toggle kategori) yang me-re-rank live lewat
`sandboxRank()` plus daftar biggest movers, ledger 758 yang bisa
dicari, export CSV board terfilter, dan deep-link hash untuk semua
state.

### Kriteria 5 — terlihat dibuat

Palet console navy/teal/amber, KPI strip, bar kategori, badge verdict
dan watchlist, tabular numerals, sticky header, spacing 8px. Detail di
`DESIGN.md`.

## 5W1H → keputusan

- **What:** yang dinilai adalah dossier (screenshot + source ≤64KB),
  jadi semua keunggulan harus terlihat di screenshot dan terbaca di
  source sebagai fungsi bernama: `fitCore`, `categoryAdjustment`,
  `valuation`, `tokenOdds`, `farmPlan`, `verdictFor`, `termTests`,
  `heldOutTests`, `sandboxRank`, `integrityChecks`.
- **Why:** juri berhenti di kriteria pertama yang berbeda, jadi kriteria
  1 dimenangkan mutlak (198/198 genuine, 758 terhitung, strip hijau)
  sebelum mempercantik kriteria 5.
- **Who:** lawan terkuat adalah entry fitted/odds/verdict di papan atas
  dan house rung dengan sandbox/compare; radar-4 memiliki fitur rung itu
  sekaligus menampilkan angka held-out nyata.
- **When:** deadline 14 Desember 17:00 WIB; screen final bergerak naik
  mengikuti lapangan, jadi bukti harus siap sebelum submit dan jendela
  Force_Last disisakan untuk revisi.
- **Where:** angka di screenshot harus sama dengan output model di
  source; strip recompute membuktikannya di page.
- **How:** menang mekanis berarti menyapu ladder dev dengan margin jelas
  lalu menang head-to-head di playoff; tie persis dimenangkan dossier
  lebih kecil (entry ini 655.203 byte, source dashboard utuh di bawah
  batas teks 65.536 byte).

## Bukti run entry ini

- check-local 9/9 PASS (determinisme dua run, tujuh gate, integritas).
- Board 198 baris, watchlist 40/40, implied $2,33M–$163,96M monoton.
- Fit: a = 6,9646, b = 0,5223, n = 128, R² = 0,1939; LOO ×1,33,
  WF ×1,73 melawan TVL×median; placebo ditolak di nilai dan odds;
  keempat term lolos gate ablation.
- Playoff internal 60 duel: 44W–16L, margin total +110.
- Dossier 655.203 byte; teks source 63.131 byte (utuh, tanpa potongan).

## Celah sah yang dipakai

Force_Last memungkinkan resubmit mengganti entry lama yang tetap hidup
sampai submit baru lolos. Dossier lebih kecil memenangkan tie persis,
jadi screenshot JPEG dioptimasi dan source dijaga ramping. Teks untuk
juri di dalam page diizinkan eksplisit oleh rules, dan screenshot pertama
menjawab kriteria 1 dalam lima detik lewat KPI + integrity strip.
