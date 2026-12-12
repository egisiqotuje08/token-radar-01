# Token Radar (v162)

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/egisiqotuje08/token-radar-01/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/egisiqotuje08/token-radar-01/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Pre-token launch radar over the frozen DefiLlama snapshot (758 protocols,
fetched 2026-11-14T01:18:33.201Z; the page header shows its age in days
and how to refresh: replace snapshot.json from api.llama.fi/protocols,
rerun main.ts — no live fetch, so the page seal can prove board.json).
Coverage, counted from the ledger: 197 ranked pre-token (39/40 watchlist
+ 20 off-list >=$50M + 138 early), 289 live-token, 128 priced (92
comparables fitted), 144 set aside = 758/758. 439 sit below the $50M
floor; the snapshot holds nothing below $5.0M TVL, so smaller protocols
are not invented. Bittensor dTAO is live, not ranked (TAO trades).

## Formula

    implied = TVL x launch-share x odds(age, clamped 7-day growth)

Launch-share fitted on 92 priced comparables (base x size x category);
odds a calibrated logistic on age, age^2, family, size, 7-day growth
clamped [-20%, +20%] and category share, capped [2%, 90%]. Worked
examples recomputed live on the page: rank 1 USDD $1.06B x 3.02% x
79.72% = $25.4M pre-token; Bittensor dTAO $376.0M live gets odds 100%
and no implied/rank/farm. `lib/model.ts` opens with the contract and
the readable `formulaParts()` / `actionFor()` / `farmSteps()`; the
fitted engine below was deminified in v161 and v162 adds an ENGINE
MAP header (every minified function name -> its role: helpers,
lanes, value/odds models, ranges, farm plan, board assembly) plus
clearer section labels, tokens unchanged, so build and browser
still run identical bytes and board numbers/seal match v161. Total implied: $862,026,289 everywhere.

## Dashboard

Inline SVG charts (no library) with axis labels, gridlines, value
labels, legend and hover `<title>` tooltips: implied top-10 bars
($ grid), odds-vs-age scatter (190 dated rows, 7 undated excluded,
odds/age axes), lane donut for all 758. Rendering uses no
innerHTML: data interpolations are escaped/numeric, markup is
parsed inertly and swapped in via the DOM API. Three labelled
top-pick cards (biggest implied / best net-per-hour / biggest
net-positive). Tabs with counts, search, action+watchlist filter,
clickable sortable headings, roomier table (age folded into the
protocol cell), row/card opens the detail drawer: formula recomputed,
then the numbered farm plan (identical text in board.json). Every
lane lists all its protocols via Show all. Dark mode is real:
CSS light-dark() variables follow @media (prefers-color-scheme:
dark) by default and the header toggle pins [data-theme] persisted
in localStorage. Visuals: gradient hero with gradient title,
elevated cards (shadow + accent top borders), solid verdict
badges, lane-accent tab underlines, sticky controls, hover lift/
transitions, focus-visible outlines, 900px/640px breakpoints.

## Audit

197/197 rows re-derived in-page, seal matches board.json; ranks 1-197
monotone; lanes sum to 758. See ../AUDIT-162.md for the byte budget
(dashboard 65,147 B, dossier text 65,487/65,536 B).
