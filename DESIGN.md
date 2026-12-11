# Design note — Token Radar dashboard

The page is a working instrument, not a landing page: a dense
board an analyst can interrogate, with every number traceable to
the model that produced it.

## Layout

- A header strip names the model version, the snapshot date, the
  total implied value and the ranked count, and states that the
  page refits live.
- Six evidence cards lead: out-of-sample miss against the flat
  baseline, range coverage against the stated bands, odds Brier
  against the base rate, terms kept with placebos rejected, the
  Farm count with the best net per hour, and the watchlist with
  the full ledger count.
- A checks strip shows the ten integrity checks green, the blind
  category-out miss beside the flat miss, and the live seal
  verdict (the page recomputes the board and compares its seal
  with `board.json`).
- A lane accounting bar splits the 758 scanned protocols into
  ranked, traded, unproven and set-aside, with the reason counts
  spelled out, so no protocol disappears silently.
- The board table is sortable and filterable by lane, verdict,
  watchlist and free text. Implied value carries a log-scaled
  bar; odds carry a proportional bar; imputed age or growth is
  marked with its P25–P75 interval instead of a false point.
- A detail drawer per row shows the allocation at risk, the drop
  slice, fees broken into gas, bridge, slip, borrow and risk
  haircuts, carry, net and net per lock-hour, the full dated
  farm plan with a copy button, the value waterfall, sensitivities
  (7d +5pt, +1y age, age-free and strict odds with rank deltas),
  the odds contributions and the five nearest peers.
- Calibration, blind/noise and range-honesty panels close the
  page: Brier decomposition with bins, category-out and de-leak
  results, corner rank stability, and stated versus observed
  band coverage.

## Visual language

Tabular numerals throughout, an 8px spacing rhythm, sticky table
headers, verdict badges (Farm green, Marginal amber, Skip grey),
and lane colours matched between the accounting bar and the
table badges. The drawer traps focus, closes on Escape, and
returns focus to the row that opened it.
