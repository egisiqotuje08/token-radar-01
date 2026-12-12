# Token Radar v162 — patch atas v161 (prejudge GLM NVIDIA 8,8+8,6)

Basis entry161 (tidak disentuh). TIDAK submit, TIDAK ukur GLM
(koordinator). Penulis: Muse Spark 1.3 sesi builder; rute front-tier
dicoba dulu 12 Des 2026: Multos astra 502, glm-5-3-flash 429,
ML.ai 127.0.0.1:18099 connection refused, agy VPS SSH tidak tembus.
Detail: ../AUDIT-162.md. Catatan: dossier text hanya memuat
dashboard (a-model.js, app.css, app.js, index.html), jadi bukti
visual/dark/audit ditaruh di file-file itu, bukan README ini.

## Berubah vs entry161 (semua lemah sekaligus, dalam budget)
1. Dark mode nyata: light-dark() vars + @media
   (prefers-color-scheme: dark) default OS, toggle header
   [data-theme] persist localStorage; screenshot gelap terpisah
   ../shot-5-dark.jpg (gate screenshot entry 3-4 file).
2. Visual tidak plain: gradient hero+judul, shadow/elevation,
   aksen kartu/badge verdict/tab lane, hover/transition, sticky
   controls, focus-visible, breakpoint 900/640px.
3. Auditability: ENGINE MAP di kepala engine lib/model.ts
   (nama minified -> peran, per section) + label section lebih
   jelas; token/output tidak berubah, board.json byte-identik.
4. Tukar byte: app.js dipadatkan membiayai CSS+map; dashboard
   64.842->65.147 B, dossier text 65.487/65.536, dossier 544.908.

## Bukti build (node entry162/main.ts --input ../v157-2348/input157)
Lihat ../AUDIT-162.md (byte, deterministik, seal, UI headless).
