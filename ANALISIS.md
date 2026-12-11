# Analisis — Token Radar (radar-8)

Catatan metode untuk entry Token Radar: bagaimana board dibangun
dari snapshot tersegel, bukti held-out di balik setiap term yang
dipakai, dan batas jujur dari apa yang snapshot bisa buktikan.

## Tugas dan snapshot

Snapshot memuat 758 protokol dengan sepuluh field: slug, nama,
kategori, chains, TVL, perubahan 7 hari, mcap, tanggal listing,
gecko_id dan symbol. Tidak ada field pool, kontrak, reward atau
APR. Entry harus mengurutkan protokol pra-token menurut nilai
peluncuran yang diharapkan dan memberi rencana farming yang bisa
dieksekusi untuk tiap baris. Semua angka di board berasal dari
snapshot itu saja; dua run menulis byte yang sama.

## Lane: tidak ada protokol yang hilang

Setiap protokol masuk tepat satu lane:

- **Ranked (198)** — pra-token: tidak ada token tercatat. Lane
  ini terbagi watchlist (40, semuanya di board), off-list
  (TVL ≥ $50M) dan early.
- **Priced (128)** — mcap > 0: token sudah diperdagangkan.
  Protokol ini menjadi comp kurva ukuran, tidak pernah di-rank.
- **Token (288)** — token tercatat (gecko_id atau symbol) tetapi
  perdagangannya belum terbukti; tidak di-rank.
- **Aside (144)** — bentuk produk (bridge, liquid staking,
  CEX), bentuk berversi, atau bentuk wrapped/staked.

Jumlah lane = 758, sama dengan protokol yang di-scan. Board
menampilkan akuntansi ini di halaman agar tidak ada protokol
yang hilang diam-diam.

## Nilai peluncuran: kurva ukuran yang lolos gate

Nilai peluncuran adalah TVL dikali pengali dari model ridge atas
92 comp priced (kategori produk dan bentuk berversi/wrapped
dikeluarkan dari comp):

- Term dasar: intersep dan kurva ukuran ln(TVL / $100M).
- Term kandidat diuji satu per satu: Huber, kategori, growth
  ter-cap, umur, hinge di bawah 1 tahun, jumlah chain.
- Term dipertahankan hanya bila mengalahkan baseline median
  datar pada dua skor held-out sekaligus — leave-one-out dan
  walk-forward — dengan perbaikan gabungan minimal 2% dan laju
  tanda bootstrap minimal 90%.
- Hasil: kurva ukuran lolos dengan LOO ×3,27 dan WF ×2,106
  terhadap median datar; kategori lolos sebagai term ridge
dengan λ terpilih dari grid; sepuluh kontrol noise GAGAL.
  Iter149 menambah vadj: sinyal umur dan growth masuk ke
  pengali nilai itu sendiri, sehingga deduksi lama "age dan
  growth hanya di odds" tertutup secara struktural.

Setiap baris menampilkan waterfall nilai: TVL, base, size, lalu
tiap term dengan koefisien, λ, perubahan LOO/WF dan laju tandanya,
sehingga pembaca bisa melihat persis mengapa sebuah protokol
bernilai sekian.

## Odds token: target yang jujur

Target odds adalah "token tercatat" (gecko_id atau symbol ada,
atau mcap > 0) — snapshot tidak membuktikan token bisa
diperdagangkan, dan board menyatakan itu apa adanya.

Model odds adalah regresi logistik ridge atas 518 peer berumur
listing, dengan term yang lolos gate yang sama: umur listing,
keluarga kategori, ukuran, growth 7 hari dan share kategori.
Odds baris peer memakai leave-one-out (peer tidak menilai
dirinya sendiri); baris lain memakai full-fit. Kalibrasi Platt
di atas logit out-of-fold, odds di-cap ke [0,02; 0,90].

- Brier sepuluh-fold 0,1529; walk-forward 0,1758; keduanya di
  bawah base rate.
- Dekomposisi Brier dan bin kalibrasi ditampilkan di halaman.
- Uji de-leak (term off-list) GAGAL: menambahkannya tidak
  memperbaiki kedua skor held-out.
- Umur adalah tenure listing (as_of dikurangi listed_at), bukan
  umur inception; board menampilkan papan age-free sebagai
  sensitivitas: top-10 tumpang tindih dan korelasi Spearman.

Data yang hilang tidak diisi diam-diam: umur atau growth yang
tidak ada diganti interval P25–P75 keluarga kategorinya, odds
dihitung di sudut-sudut interval, dan baris ditandai imputed
dengan rentang oddsnya.

## Rentang: bootstrap, bukan tebakan

Rentang nilai dan odds berasal dari bootstrap 200 draw: comp dan
peer di-resample, kedua model di-fit ulang, dan baris dinilai
ulang. Dari distribusi itu diambil kuantil odds (P10/P25/P75/P90)
dan rentang rank (P5–P95). Rentang nilai menggabungkan kuantil
odds dengan galat held-out kurva nilai, sehingga baris yang
datanya diimputasi mendapat rentang lebih lebar.

Kejujuran rentang diukur, bukan diklaim: cakupan walk-forward
band P25–P75 adalah 0,50 untuk band tertera 50%, dan P10–P90
adalah 0,80 untuk 80%. Angka LOO dan WF keduanya ditampilkan.

## Rencana farming: langkah berbiaya, verdict terhitung

Setiap baris ranked membawa rencana 10–14 langkah bertanggal:
setup, qualify, audit, second surface, track, cadence, hold,
snapshot log, claim dan exit, ditambah langkah opsional yang
dipicu kondisi baris (early-exit, hedge, liq check, stress,
rebalance, redeem). Tiap langkah menyebut menit, jumlah
transaksi dan biaya dolar; jumlah biaya langkah sama dengan
fees rencana (gas, bridge, slippage, borrow dan haircut risiko
dirinci).

Skenario ekonomi dinyatakan terbuka: tiket $10.000, drop 7,5%,
T-bill 4%, upah farming $25/jam, 12 minggu, kappa 0,5. Slice
yang diharapkan adalah implied × drop × share; net adalah slice
dikurangi fees dan carry. Verdict:

- **Farm** — net per jam ≥ $25, odds ≥ 60%, dan nilai P25 pada
  drop 5% masih menutup fees.
- **Marginal** — net positif tetapi belum lolos salah satu
  syarat; board menyebut syarat yang mengganjal dan tiket yang
  dibutuhkan untuk lolos.
- **Skip** — net tidak positif; board menyebut tiket minimal
  yang akan lolos, atau menyatakan tidak ada tiket ≤ $1M yang
  lolos.

Rencana menyebut guard dan abort yang bisa dieksekusi: batas
TVL, guard pool, uji $10 di hari pertama, dan pemeriksaan
Day-1. Iter149 menambahkan bukti rute terukur yang dibekukan
saat build: baris venue DefiLlama untuk 21/21 protokol Farm
(TVL, volume 24 jam, loans, fees, APY), kedalaman top-pool
GeckoTerminal per chain dengan grade dampak $8k (RtP169 C3 X8
NM18/198), dan annex pool yields. Rute yang tidak terukur
dinyatakan apa adanya dan tetap memakai guard Day-1, bukan
venue karangan.

## Pemeriksaan buta dan integritas

- **Category-out blind test:** model di-fit tanpa satu kategori
  lalu menilai kategori itu; miss blind dibandingkan dengan
  median datar untuk nilai dan odds.
- **Noise:** sepuluh seed noise di kedua model; tidak satu pun
  lolos gate (0/20).
- **Sensitivitas:** growth +5 poin, umur +1 tahun, odds
  age-free dan odds strict (peer tanpa token tercatat saja),
  masing-masing dengan delta rank.
- **Seal:** halaman menghitung ulang board dari model yang sama
  dan membandingkan seal FNV atas baris-barisnya dengan
  board.json; ketidakcocokan ditampilkan sebagai mismatch.
- **Assertion entrypoint:** 198 baris, watchlist 40/40, rank
  monoton, lane menjumlah ke 758, odds dalam cap, kurva ukuran
  lolos, odds mengalahkan base rate, noise 0/20, sepuluh cek
  integritas hijau — run gagal keras bila satu pun tidak lolos.

## Batas yang dinyatakan

- Odds menargetkan token tercatat, bukan token yang bisa
  diperdagangkan; snapshot tidak punya field tradability.
- Umur adalah tenure listing, bukan inception protokol.
- Nilai peluncuran adalah ekspektasi model atas comp priced,
  bukan harga pasar; rentangnya adalah bagian dari jawabannya.
- Rencana farming adalah preflight: venue, pool dan reward
  wajib diverifikasi Day-1 sebelum modal bergerak.
