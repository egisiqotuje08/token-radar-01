# Token Radar — design notes

A dark console for reading 758 protocols at a glance. The page is one
hash-routed document (`dashboard/index.html` + `app.css` + `app.js`) fed by
`data.js` and `model.js`; no framework, no network, no webfonts.

## Palette and type

- Ground: deep navy `#0B1220`, panels `#111C33` / `#0D172B`, hairlines
  `#1F2D4D` and `#2A3B60`.
- Signals: teal `#2DD4BF` for the radar accent and "Farm now", blue
  `#60A5FA` for "Farm small", amber `#F59E0B` for watchlist badges and
  "Watch", red `#F87171` / green `#34D399` for 7d direction and risk flags.
- Type: system sans at 13.5px with tabular numerals everywhere, so money
  columns line up; monospace only for the model formula and slider values.
- Shape: 8px radius panels, pill badges, 8px spacing rhythm, sticky table
  headers, a radar-scope mark (teal ring, sweep, amber blip) in the brand.

## Views

- **Board** — KPI strip (758 scanned, 198 ranked, watchlist 40/40, LOO/WF
  multipliers, live apart), the six-check integrity strip recomputed in
  page, implied-value-by-category bars, then the sortable, filterable
  198-row board with pin-to-compare and CSV export.
- **Detail** — rank header with implied value, odds, Net/hr and EV density;
  a dollar waterfall from TVL through fitted core, category, growth,
  maturity and breadth; odds derivation (category rate × age-band rate);
  "what moves this value" sensitivities; and the 10-step costed farm plan
  as a numbered timeline with cost/time pills.
- **Model, Placebo & Sandbox** — LOO and walk-forward multiplier cards,
  held-out split table, the hash-placebo control table, per-term ablation
  verdicts, top-10 ablation overlap, and sliders that re-rank the board
  live through `sandboxRank()`.
- **Live & Calibration** — the top 24 live tokens kept apart from the
  board, and the category calibration table (raw median, shrunk, applied
  multiplier).
- **Ledger** — all 758 protocols in four lanes (ranked / live / token
  recorded / set aside), searchable, each with its lane reason.

## Interaction rules

- Hash routing carries view, filters, sort, protocol and compare pins, so
  every state deep-links (the four screenshots are board, detail,
  watchlist-filtered board, and model view).
- Compare tray pins at most three protocols and highlights the best cell
  per column.
- Everything numeric on screen is recomputed by `model.js` from the
  snapshot embedded in `data.js`; the screenshots and the code cannot
  drift apart without the integrity strip turning red.
