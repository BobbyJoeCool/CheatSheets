# Layout tests

Playwright tests that open every numbered sheet at print scale and fail any sheet where content is cut off or the header/footer wraps.

## Setup

From the repo root, once:

```sh
npm install
```

The tests use the installed Google Chrome, so there's no browser download. The sheets load Google Fonts, so the machine needs to be online. If the fonts fail to load, the tests stop with an error rather than reporting wrong measurements.

## Run

All commands run from the repo root.

```sh
npx playwright test                                   # every sheet
SHEETS=Python npx playwright test                     # one set (the -Sheets suffix is optional)
SHEETS="Python,YAML,Docker" npx playwright test       # several sets
SHEETS=Python/05 npx playwright test                  # one sheet by number
SHEETS=Python/05-12 npx playwright test               # a range
SHEETS="Python/*print*" npx playwright test           # file-name glob
SHEETS=Sheets/Python-Sheets/py-05-print-output.html npx playwright test
npx playwright test -g "Python-Sheets"                # Playwright's own title filter also works
npx playwright show-report                            # HTML report: failures include a screenshot with problems outlined in red
```

`npm test` is the same as `npx playwright test`.

## What fails a sheet

| Check | Meaning |
| --- | --- |
| `footer-overlap` | Content runs down into the footer or off the page |
| `clipped` | A box with `overflow: hidden/auto` cuts off its content, such as code lines, table cells or long words |
| `column-spill` | Content sticks out of its column into the gap or the next column |
| `header-overflow` | Something in the header pokes outside the header bar |
| `header-lines` | The title wraps past 2 lines, the sheet number past 1, or the description past 3 |
| `footer-lines` | A footer link (prev, next, home or set index) wraps to a second line |
| `footer-overflow` | The footer nav is wider than the footer, or pokes outside it |

## Limits (env vars)

| Var | Default | Notes |
| --- | --- | --- |
| `H1_LINES` | 2 | Max lines for the sheet title |
| `DESC_LINES` | 3 | Max lines for the header description |
| `NUM_LINES` | 1 | Max lines for the "Sheet NN" badge |
| `NAV_LINES` | 1 | Max lines for each footer link |
| `FOOTER_GAP` | 0 | px that content must stay clear of the footer line |
| `TOL` | 1 | px of measurement slack |
| `IGNORE_FONTS` | unset | `1` measures even if the web fonts didn't load (results will be off) |
| `PW_CHANNEL` | `chrome` | `chromium` uses Playwright's own browser build |

The measurements use the screen stylesheet at zoom 1, which is the print scale. The footer is checked with the "⌂ All Sheets" badge showing. Print hides that badge, so a footer that passes here also fits on paper.

## CI

`.github/workflows/layout.yml` runs these tests on every pull request and on pushes to `main`, for the numbered sheets added or edited in the change. `changed-sheets.mjs` picks them from the diff:

| Changed | Sheets checked |
| --- | --- |
| A numbered sheet (added or edited) | That sheet |
| Anything else (shared or set CSS, scripts, `tests/`, config, docs, deleted sheets) | None; if nothing else changed, the tests are skipped |

Changes to shared files are not checked automatically. After one, run the workflow by hand (below) with `all` or the affected set.

The run summary lists the sheets checked. When a test fails, the Playwright report (with a screenshot of each failing sheet, problems outlined in red) is attached to the run as `playwright-report-N`. Every run ends in one **Layout result** check, so that's the check to mark required for `main`.

To check the same sheets locally before pushing:

```bash
SHEETS="$(node tests/layout/changed-sheets.mjs main)" npx playwright test
```

(`none` as the output means there's nothing to check.) A full run on any branch: Actions → Layout → Run workflow, with `sheets` left at `all` or set to any `SHEETS` selection. A full run is split across 4 runners.
