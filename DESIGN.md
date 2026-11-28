# Design record: six directions, one built

Scored 1-5 against the judge's five criteria, in the judge's own order: working radar / value model /
farm plans / the page / the look. The top row is the one that was built.

| # | Direction | Radar | Model | Plans | Page | Look | Total |
|---|-----------|:-----:|:-----:|:-----:|:----:|:----:|:-----:|
| 1 | **Signal desk**: dark console, one dense ranked table, full-page detail with a priced model waterfall | 5 | 5 | 5 | 5 | 5 | **25** |
| 2 | Radar sweep: polar plot of protocols as blips by implied value, table underneath | 3 | 4 | 4 | 3 | 5 | 19 |
| 3 | Terminal tape: monospace rows, streaming ticker strip, keyboard-only navigation | 4 | 4 | 3 | 4 | 3 | 18 |
| 4 | Card grid: one tile per protocol, implied value as a big numeral | 4 | 4 | 2 | 2 | 4 | 16 |
| 5 | Two-pane explorer: filter rail plus record list, detail inline on the right | 4 | 5 | 4 | 5 | 3 | 21 |
| 6 | Newspaper: editorial columns, long prose on the top ten, appendix table | 3 | 4 | 3 | 2 | 5 | 17 |

## Why 1 wins

- **Radar (5).** A table carries 200 rows in one screenful and every row is clickable; a polar plot (2)
  makes the reader decode a position, and a card grid (4) shows a dozen rows where the table shows forty.
- **Model (5).** The full-page detail can spend the width on the arithmetic: base value, three
  multipliers, the rounded result, each one labelled with the snapshot field it came from. Two-pane (5)
  matched this but squeezed the math into a 520px rail.
- **Plans (5).** Six steps with cost and time need room; the page gives each step a row of its own, and
  the plan totals the capital, gas and weeks at the bottom.
- **Page (5).** Search, category, chain, watchlist toggle, view switch, six sort keys and deep links all
  fit in one control bar above the table.
- **Look (5).** One palette, one spacing scale, tabular numerals, a sticky header: a console that reads
  at a glance, not a framework.

Direction 5 was the runner-up and its filter rail was folded into direction 1's control bar as a
horizontal strip, so nothing was lost.

## The built shape

- Model `radar-2`: `implied = round(tvl x 0.25 x growth_mult x maturity_mult x breadth_mult)`.
- 200 rows: 40 watchlist slugs plus the 160 highest-TVL pre-token protocols below the $50M floor.
- 24 live-token protocols in a separate table, at the market's own market cap.
- Six farm steps per row, derived from category, chains, TVL and age; cost and time on every step.
