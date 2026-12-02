# token-radar-01 — ANALISIS (§17 protokol baca-brief mendalam)

Ditulis 1 Des 2026 ±19:15 WIB, sebelum build v3. Entry berjalan: submission
`01a222d0-6a21-711c-a86a-ea9412605968` ("Ample Apex", commit e779b7a).

## 17.1 Brief utuh — kutipan persis

Sumber: `kits/token-radar-01/token-radar-01-kit/competition.yaml` (467 baris, dibaca penuh),
`input/README.md`, `kit.json`. Deadline **2026-12-14T10:00:00Z = 17:00 WIB**; hadiah
$1.325/10 tempat ($1.000/$50×4/$25×5), Force_Last, maks 5/hari & 10 total, tanpa entry fee.

Brief juri persis (competition.yaml, "The judge"):

> "You are the judge of make.fun's best token launch radar bounty… Each entry is a dashboard:
> three screenshots of it (the board, a protocol's detail view and a filtered view) and the
> dashboard's source text, read from its dossier. The board's job is to find protocols whose
> token does not exist yet, rank them by an implied value, and show a reader how to farm each
> one. You will be shown two entries, Entry A and Entry B. Pick the better radar.
>
> Rank by these criteria, the most important first.
> 1. A working radar: the board covers every protocol on the snapshot's watchlist, ranks the
>    pre-token ones by an implied value it states, and the screenshots and the code agree; a
>    screen with no data or code behind it counts for nothing. The watchlist is the floor,
>    never the ceiling, so a board may carry protocols below it.
> 2. The value model: the implied value follows from the snapshot's own figures, the protocol's
>    TVL, its seven-day growth and how long it has run with no token, and not from a hardcoded
>    list of names; the board separates protocols whose token already trades from those still
>    to come.
> 3. Farm plans: each protocol's plan gives concrete steps with what they cost and how long
>    they take, not slogans.
> 4. The dashboard as a page: sortable and filterable, readable at a glance, with a detail
>    view for each protocol.
> 5. It looks made: a chosen palette, consistent spacing, type that reads, not a framework
>    pasted wholesale.
>
> When you speak of code, name the function; quote no more than a few words of it.
> Go through the criteria in order, find the first one where they differ, and let that decide
> unless a later one differs by much more."

Mekanisme skor persis: juri AI (yaml: "superbot at reasoning effort high"; API heat entry
kita mencatat model `z-ai/glm-5.3-flash`) membaca 2 dossier per call (screenshot dulu, lalu
teks source dashboard ≤65.536 byte), memilih pemenang margin 1–5, tiap pair 2 call (urutan
ditukar), skor call = 0,5+0,1×margin. Dev: 4 anchor + 8 game adaptif vs 7 house member
(4 anchor + 3 rung); interval high mencapai money line → +8 game scrutiny (total 20).
Final: screen di place 40 (interval high ≥ low peringkat-40), shortlist 3 ronde Swiss,
racing di batas hadiah, playoff 12 entry (semua pair 1×) + 3 game top-2; rank = win rate
Bradley-Terry, playoff di atas non-playoff; tie persis → head-to-head playoff → dossier.json
lebih kecil → receipt lebih awal. Top-5 final direview tim ≤60 menit.

Gate 7 baris (semua wajib): dashboard_files (index+css+js, ≤400 file/4MiB, tanpa
http/https di atribut/CSS/import), board_file (100–4.000 row, slug dari snapshot, implied
positif ≤1e14), sorted_by_value (rank 1..N unik, implied tidak naik), coverage (watchlist
40/40), farm_steps (3–12 string 20–600 char/row), screenshots (3–4 PNG/JPEG ≤512KiB,
sisi panjang ≤1440, sisi pendek ≥800), dossier_matches (buildDossier byte-identik, ≤1,5MiB,
teks ≤65.536 byte — source dashboard harus utuh terbaca, target <64KB termasuk model.js).
Program jalan 2× harus byte-identik, Node 22 stdlib, tanpa network, 120 dtk.
Snapshot: 758 protokol ≥$5M TVL, watchlist 40 (≥$50M, tanpa token tercatat, bukan produk
wrapped/staked/bridged/versioned/exchange, tanpa parentProtocol), field persis 10:
slug,name,category,chains,tvl_usd,change_7d,mcap_usd,listed_at,gecko_id,symbol.
"records no token" ≠ bukti token tidak ada; implied value = klaim entry.

## Entry sekarang — angka terverifikasi API (1 Des 2026 ±19:00 WIB)

- Status finished, valid=1, dev win_rate **76,384%** (SE 3,04%), interval 90%
  **[71,39%, 81,38%]**, **9W-3D-0L / 12 match**, dossier 776.016 B. Tidak scrutinised
  (12 match) → interval high tidak mencapai money line.
- Alasan juri per match (24 call): kekuatan yang diakui = model.js yang sama dengan program
  (`valuation()` dihitung ulang di page), waterfall dolar di detail, breadth term, Live view
  terpisah + screenshotnya, farm 6 langkah + total, deep-link hash.
- Kekalahan/draw vs 3-mid & rung: juri mengkredit rung untuk **model sandbox, tab detail
  (Overview/Model/Farm), pins, compare, palette, model page, farm guide**, dan berulang kali
  membandingkan coverage "104/104" milik house dashboard (snapshot kalibrasi lama) melawan
  "40/40" kita — draw 3-mid (margin 3 lawan), draw rung R4 & R5.
- Cacat coverage terukur entry sekarang: board 200 = 40 watchlist + 160 di bawah floor
  menurut TVL; **39 dari 160 itu produk Bridge/Liquid Staking/dll** yang brief sendiri
  nyatakan bukan subjek pre-token, dan **20 protokol genuine di atas floor yang tidak di
  watchlist terlewat seluruhnya** — termasuk sentora-curator, TVL terbesar di snapshot
  ($2,758B). Coverage genuine entry sekarang = 161/198 = 81,3%.

## Ambang placed — leaderboard dev terverifikasi API (1 Des ±19:05 WIB)

- 23.844 entry ter-rank dev (42.586 submission total per antrean koordinator).
- Rank 1–50: **semua 20W-0D-0L scrutinised**, win rate 95,80–96,68%.
- **Screen line final = low peringkat-40 = 94,58%**; money line (low peringkat-10) = 94,96%.
- Entry sekarang high 81,38% → **pasti tersaring keluar final, $0**. Resubmit hanya masuk
  akal bila dev diprediksi menyapu house ladder (20-0-0, margin jelas) — target internal:
  menang kedua arah margin ≥2 melawan deskripsi rung & komposit top-field di pre-judge GLM.
- Tie persis di final dimenangkan dossier lebih kecil → target dossier ≤±500KB
  (screenshot JPEG teroptimasi) tanpa mengorbankan keterbacaan.
- Judul top-field (bukti pola lapangan terkuat): "every value term fitted and tested
  held-out twice, token odds from the peers' record, integrity strip, costed farm verdicts"
  (#1 kiencx 96,68%); "198 rows, every one of 758 protocols accounted for" (#2);
  "758 protocols in four named lanes" (#6); "category-calibrated launch values" (#8);
  "launch odds given no token so far, every term (and a noise control) tested blind twice,
  11-step costed plans" (#10). Lapangan terkuat sudah: fitted+held-out, odds, integrity
  strip, verdict, 198 row, 758 accounted. v3 harus menyamai SEMUA itu lalu menang di
  eksekusi + bukti (angka held-out nyata di page, bukan klaim judul).

## 17.2 Requirement mapping (kriteria → perilaku → bukti)

1. Working radar → board = **seluruh 198 protokol genuine pre-token** (aturan watchlist
   tanpa floor, diterapkan dari field snapshot: tanpa token tercatat + bukan kategori
   produk Bridge/Canonical Bridge/Liquid Staking/Liquid Restaking/Restaked BTC/CEX +
   bukan nama versioned/wrapped/staked/staking/exchange-prefix), watchlist 40/40 terflag,
   20 di atas floor di luar watchlist ikut ter-rank + terlabel. Ledger 758 dalam 4 lane
   (198 ranked / 129 live bermcap / 287 token tercatat tanpa mcap / 144 produk+versioned
   disisihkan dengan alasan). Integrity strip di cover menghitung ulang di page:
   40/40, rank unik, monoton, recompute page == board.json 198/198, 758 accounted.
   Bukti: check-local + strip terlihat screenshot 1.
2. Value model → **radar-3 fitted**: core = exp(a)·TVL^b di-fit OLS log-log dari 128 live
   comp bermcap>0 (a=6,965, b=0,522 terverifikasi prototipe), × category adjustment
   (median mcap/TVL per kategori, shrink k=8 ke median global 0,214, clamp [0,5;2,0]),
   × growthMult (clamp −50..100, bobot 0,35), × maturityMult (0,7+0,3·min(age,1095)/1095),
   × breadthMult (0,02/chain maks 4). Semua dihitung di `lib/model.ts` dari snapshot,
   page menjalankan file yang sama; waterfall dolar per protokol. Held-out dua arah
   ditampilkan apa adanya: core log-fit median APE 87,7%/85,3% vs TVL×median 92,2%/88,1%
   (log-fit menang dua arah); odds AUC 0,741/0,766, Brier 0,205/0,193 vs baseline
   0,248/0,247. Live token dipisah total (view + tabel kalibrasi, tidak pernah di-rank).
3. Farm plans → 8 langkah/protokol, aksi spesifik kategori (curator vault, CDP mint,
   basis, perps margin, prediction, RWA mint, lending supply+borrow, DEX LP…), gas token
   per chain, modal bertingkat dari TVL, timeline Day 0/7/…/hold, total modal+gas+jam,
   verdict dari EV-density (implied×odds ÷ total biaya) + gate momentum, risk flags
   (TVL jatuh, muda, single-chain, data hilang). Bukti: screenshot detail + board.json.
4. Page → sort 8 kunci, filter search/kategori/chain/watchlist/verdict, detail per
   protokol (waterfall, sensitivitas "what moves this value", derivasi odds, farm
   timeline), compare pins maks 3, sandbox slider (bobot growth/maturity/catAdj → re-rank
   live + movers), ledger view searchable, deep-link hash untuk semua state.
5. Looks made → palet console navy/teal/amber dipertahankan tapi dipoles: KPI strip,
   bar kategori, badge verdict/watchlist, tabular numerals, sticky header, spacing 8px.

Token odds (sekunder, tidak masuk implied): odds = clamp(catRate_shrunk ×
bandRate/globalRate, 0,03–0,95); catRate = share peer sekategori yang mencatat token
(shrink k=10 ke global 0,549), bandRate per band umur (0–180: 0,294 … 1095+: 0,777
shrunk). Label jujur: "cross-sectional peer rate, not a promise". EV = implied×odds
hanya untuk verdict, bukan ranking.

## 17.3 Skills & tools

- Builder: agy CLI Claude Opus 5.5-high (front-tier §6; Sol/xingchi timeout, Multos Astra
  tanpa tool-calling — terverifikasi 1 Des ±19:10 WIB; sesi agy ter-bundle via
  `--antigravity-dir`). Reviser: sesi agy kedua (§8).
- Pre-judge: GLM-5.3-flash (model juri terverifikasi API) via Multos lokal
  `prejudge-glm/prejudge.mjs` — lawan: entry sekarang, starter 2-plain, komposit top-field.
- Benchmark lokal: run 2× byte-identik, check-local (gate mirror), kit `check` 0 failed.
  SSH vm-3-108 reset via proxy 1 Des malam — benchmark jalan lokal (node), dicatat.
- Screenshot: Chromium headless lokal (playwright cache ada), viewport 1440×900, JPEG
  teroptimasi target ≤120KB/file.
- Submit: kit CLI + keypair mamulokan, GitHub egisiqotuje08, badge §9.4 handle egisiqotuje08.

## 17.4 Kandidat (8 arah, skor 1–5 per kriteria juri)

| # | Arah | K1 | K2 | K3 | K4 | K5 | Total |
|---|------|:--:|:--:|:--:|:--:|:--:|:-----:|
| 1 | **Fitted radar-3 + odds + ledger 758 + integrity strip + sandbox/compare (dipilih)** | 5 | 5 | 5 | 5 | 5 | **25** |
| 2 | radar-2 + sandbox/compare saja (model tetap 0,25 arbitrer) | 4 | 3 | 4 | 5 | 5 | 21 |
| 3 | Board 342 semua pre-token-record (termasuk bridge/wrapped) | 3 | 2 | 4 | 4 | 4 | 17 |
| 4 | Log-fit murni tanpa growth/maturity (held-out term dibuang) | 5 | 3 | 4 | 4 | 4 | 20 |
| 5 | Odds masuk ranking (rank by EV) | 4 | 3 | 5 | 4 | 4 | 20 |
| 6 | Radar sweep visual polar + tabel | 3 | 4 | 3 | 3 | 5 | 18 |
| 7 | Card grid + verdict | 3 | 4 | 3 | 3 | 5 | 18 |
| 8 | Terminal tape monospace | 4 | 4 | 4 | 3 | 3 | 18 |

Kandidat 3 ditolak: brief menyatakan produk wrapped/bridged bukan subjek launch; juri
menghukum rung karena "top rows are bridge wrappers". Kandidat 4 ditolak: kriteria 2
menyebut growth & age eksplisit — membuangnya kalah di kriteria 2 meski held-out rapi;
solusi kandidat 1: growth/maturity sebagai penyesuaian skenario tertera + sensitivitas,
core & odds yang di-fit + diuji held-out. Kandidat 5 ditolak: brief menilai implied value
(nilai bila launch), odds sekunder; EV-ranking mengaburkan kriteria 2.

## 17.5 Celah sah

- Force_Last: resubmit mengganti entry; entry lama tetap hidup sampai submit baru lolos.
- Dossier lebih kecil memenangkan tie persis → kompres screenshot, source ramping.
- Judge membaca screenshot dulu: integrity strip + KPI 198/758/40-40 di screenshot 1
  menjawab kriteria 1 dalam 5 detik; screenshot 4 (live+kalibrasi+ledger strip) menjawab
  kriteria 2. Text untuk juri di page diizinkan eksplisit oleh rules.
- Dev screen hanya membaca dev ladder: menyapu rung (sandbox/compare/palette/model page/
  farm guide yang dikredit juri) adalah syarat masuk final; final dinilai ulang antar
  shortlist → fitur top-field (fitted/odds/verdict) syarat menang final.

## 17.6 Walkthrough submit → dibayar

Submit (kit submit, receipt) → transcript gate 9 cek → program jalan 2× di sandbox +
gate 7 baris (valid=1) → dev heat 12–20 game vs house ladder → interval; bila high ≥
money line: scrutiny +8 game → deadline 14 Des 17:00 WIB lock → screen place-40
(low 94,58% per 1 Des, bergerak) → Swiss 3 ronde → racing batas hadiah → playoff 12 →
top-5 review tim → leaderboard final ≤1 hari → klaim USDC Solana ke wallet
GCLZLbePUJtwhTNqu29h7T11jRLXJyVJsycUPe1fR8Q5 (claim code baru dari submit).
Penggagal per langkah: transcript gate (mitigasi §8: init dulu, ≥2 edit/file kunci,
sesi builder+reviser), gate (check-local mirror + kit check 0 failed), dev draw vs rung
(mitigasi fitur rung + coverage 198), screen (target sapu 20-0-0), final (pre-judge vs
komposit top-field margin jelas).

## 17.7 5W1H → keputusan desain

- **What**: dinilai = dossier (4 screenshot + source ≤64KB), bukan board.json mentah →
  semua keunggulan harus terlihat di screenshot DAN terbaca di source (fungsi bernama:
  `fitCore`, `categoryAdjustment`, `tokenOdds`, `valuation`, `farmSteps`, `verdictFor`,
  `sandboxRank`, `integrityChecks`).
- **Why**: juri memilih yang menang di kriteria pertama yang berbeda → menangkan
  kriteria 1 mutlak (198/198 genuine + 758 accounted + integrity strip) sebelum
  mempercantik kriteria 5.
- **Who**: juri GLM-5.3-flash (API) pairwise margin; lawan terkuat = top-field
  fitted/odds/verdict + rung house (sandbox/compare). Desain mengalahkan keduanya:
  fitur rung dimiliki, bukti fitted/odds ditampilkan dengan angka held-out nyata.
- **When**: deadline 14 Des 17:00 WIB; screen bergerak naik seiring lapangan → submit
  v3 malam ini setelah pre-judge lolos, sisakan jendela revisi Force_Last.
- **Where**: yang dilihat juri hanya dossier → data.js/board.json tidak dinilai langsung;
  angka di screenshot harus sama dengan output model di source (recompute strip membuktikan).
- **How**: menang mekanis = margin ≥2 dua arah vs rung di dev (sapu 20) + menang
  head-to-head vs komposit top-field di final; tie → dossier kecil.

**Gate peluang**: submit v3 HANYA bila (a) check-local + kit check 0 failed, run 2×
identik; (b) pre-judge GLM: v3 mengalahkan entry sekarang DAN komposit top-field DAN
starter, wins>losses dengan margin total jelas (target ≥+4 per lawan); (c) coverage
198/198 & held-out tampil. Bila gagal: pertahankan entry sekarang, laporkan tabelnya.
EV jujur: 23.844 dev-ranked, ±50 penyapu 20-0-0 memperebutkan 40 slot screen & 12 slot
playoff untuk 10 tempat — peluang placed tetap kecil (<5% realistis), tapi entry
sekarang peluangnya 0% (tersaring pasti), jadi v3 yang lolos gate bukti adalah satu-
satunya jalur bernilai positif; biaya = 1 slot submit dari 39 tersisa.

## Ambang top-10 terestimasi + jarak entry kita (koreksi Bos 19:21 WIB)

Target = JUARA/placed ($1.325/10 tempat dari 42.586 submission). **Resubmit hanya bila
benchmark memprediksi top-10 dengan bukti; band participation BUKAN alasan submit.**

Top-10 final ditentukan heat final (screen 40 → Swiss → playoff 12 → urutan playoff),
bukan dev langsung. Ambang terestimasi dari leaderboard dev terverifikasi API
1 Des ±19:20 WIB (23.859 ranked):

| Patokan | Win rate dev | Interval low | Rekor |
|---|---|---|---|
| Rank 1–2 | 96,68% | 95,52% | 20-0-0 |
| **Rank 10 (ambang top-10 dev)** | **96,21%** | **94,96%** | 20-0-0 |
| Rank 40 (screen line) | 95,88% | 94,58% | 20-0-0 |
| Rank 200 | 95,14% | 93,71% | 20-0-0 |
| Sampel 285 submission terbaru: p95 / p90 / median | 94,55% / 94,11% / 88,70% | — | — |
| **Entry kita sekarang** | **76,38%** | **71,39%** (high 81,38%) | 9W-3D-0L / 12 |

Jarak entry kita ke ambang top-10: **−19,83 poin win rate** (76,38 → 96,21),
**−23,57 poin interval low** (71,39 → 94,96), high kita 81,38% masih **13,58 poin di
bawah low rank-10**. Peringkat: sampel 285 terbaru menempatkan 76,38% di persentil
ke-21,8 dari bawah (62/285 di bawah kita) → estimasi kasar rank ±18.700/23.859
(top 78%); ambang top-10 = top 0,04%. Syarat perlu top-10 final: (1) sapu dev
20-0-0 dengan margin ≥2 dua arah vs rung (masuk klaster 96,2–96,7%), (2) lolos screen
40, (3) menang head-to-head vs komposit top-field di final. Bukti benchmark yang
dituntut sebelum resubmit: pre-judge GLM v3 **tanpa kalah** melawan entry sekarang +
starter + rung-strong + komposit top-field, margin total ≥+8 melawan komposit
top-field (bukan sekadar wins>losses), + gate teknis 0 failed. Di bawah bukti itu:
tidak resubmit.

## Estimasi band participation (skor → persentil → band → $) — bukan alasan submit

Participation reward make.fun dibayar per band persentil di luar 10 tempat prize;
tabel band token-radar tidak diterbitkan di kit. Jangkar teramati lintas kompetisi
(data koordinator 19:15 WIB): rank 242/532 (top 45,5%) = $0,016; place 28–29/±1.600
(top ±1,8%) = $0,002; ekor = $0,00001–0,0003. Pool antar-kompetisi berbeda jauh
(top 1,8% di satu kompetisi < top 45% di kompetisi lain), jadi angka di bawah adalah
estimasi orde-magnitudo, bukan tarif resmi:

| Skor dev (win rate) | Persentil (23.859 ranked) | Band terestimasi | Estimasi $ |
|---|---|---|---|
| ≥96,2% (20-0-0) | top 0,1% (rank ≤~25) | band atas | $0,002–0,02 |
| 95,1–96,2% | top 0,1–0,84% (rank 25–200) | band atas | $0,001–0,01 |
| 94,1–95,1% | top ±1–5% | band tengah-atas | $0,0005–0,005 |
| 88,7–94,1% | top 5–50% | band tengah | $0,0001–0,001 |
| 76,4% (entry kita) | top ±78% (persentil 21,8 dari bawah, sampel terbaru) | ekor | $0,00001–0,0003 |
| <70% | ekor bawah | ekor | ≤$0,0001 |

Kesimpulan band: bahkan band atas token-radar (±$0,002–0,02) tiga sampai lima orde di
bawah prize placed terendah ($25). Nilai ekonomi resubmit seluruhnya ada di peluang
placed; band hanya dicatat agar tidak ada $ yang hilang dari hitungan. Ambang placed
di atas tetap satu-satunya penentu resubmit.

## Keputusan STOP — gate §18.5 (skill makefun-win-brief, dibaca 1 Des 19:31 WIB)

Hitungan gate lapangan & EV prize (§18.5), angka lapangan terverifikasi API 1 Des 2026:

- `need = paidPlaces / fieldProyeksi = 10 / 42.586 = 0,00023`.
- Gate §18.5.2: masuk hanya bila `need ≥ 0,02`, atau `need ≥ 0,005` DAN gate §18.4
  lolos penuh. Need token-radar **0,00023** = 21× di bawah gate bawah (0,005) dan
  85× di bawah gate utama (0,02). **Gate lapangan GAGAL.**
- Distribusi persentil kita (ledger baseline §18.1, 24 entry dinilai): median
  **0,438**, terbaik **0,038**. Persentil terbaik yang pernah dicapai (0,038) masih
  **162× di atas need** (0,00023). Di lapangan token-radar sendiri: entry kita
  sekarang persentil ±0,78 (estimasi rank ±18.700/23.859 ranked); persentil terbaik
  historis 0,038 setara rank ±906 — tetap tersaring keluar (screen butuh ≤40/23.859
  = 0,0017; placed butuh ≤0,00023).
- `EV = (pool/paidPlaces) × P(persentil ≤ need) = (1.325/10) × P(persentil ≤ 0,00023)
  = $132,50 × 0 = $0`. P = 0 pada distribusi lolos-gate saat ini: tidak ada satu pun
  dari 24 entry dinilai yang mencapai persentil ≤0,00023, dan capaian terbaik 0,038
  berjarak dua orde magnitudo.

**Keputusan: token-radar-01 DILARANG dikerjakan** sampai distribusi entry lolos-gate
§18.4 membuktikan kemampuan persentil ≤0,00023 (§18.5.4). Kerja aktif dihentikan
1 Des 19:30 WIB: builder v3 dihentikan di tengah jalan (sesi Opus kena kuota 429,
sesi lanjutan Gemini dimatikan atas perintah stop), tidak ada commit/push/bundle/
submit v3. Entry lama dibiarkan apa adanya: submission
`01a222d0-6a21-711c-a86a-ea9412605968`, dev win rate **76,384%** (9W-3D-0L/12,
interval 90% [71,39%, 81,38%], valid=1, tidak scrutinised) — tidak di-resubmit.
Artefak v3 yang belum selesai tetap di `builds/token-radar-01-v3/` sebagai bahan
bila gate suatu hari lolos. Kapasitas dialihkan ke kompetisi paid ≥50 tempat /
field ≤1.000 (need ≥0,02) sesuai §18.5.3.
