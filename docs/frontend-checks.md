# Frontend quality

`Frontend quality` runs on pull requests to `main`. The workflow compares the
proposed merge with its base, including deleted and renamed files. It skips
builds for changes such as documentation or API handlers alone. Website code,
translations and public assets select the website. `apps/try` selects the
transfer site. Shared components, transfer code, shared messages, Tailcat,
root dependencies and the checks themselves select both. A manual run checks
both sites. The job uses read-only repository access and no deployment secrets.

## Run locally

Use Node 24 and Bun 1.3.4 from the repository root. Stop any dev server using
the same `.next` directory before building. The checks start standalone servers
on `localhost` ports 39328 and 39329.

```sh
bun install --frozen-lockfile
bunx playwright install --with-deps --only-shell chromium
bun run check:frontend website

(cd apps/try && bun install --frozen-lockfile)
bun run check:frontend transfer
```

The website uses a temporary SQLite database with seeded articles and releases.
The transfer check also runs the existing HTTP suite, including WASM integrity
and privacy headers. The checks exercise public pages without signing in,
sending files or using the production database.

## Review failures

Open the Actions summary for per-page numbers. Download `frontend-quality`
within seven days and open the relevant HTML report for screenshots, axe
findings and failure details. Locally, run `bunx playwright show-report
playwright-report/frontend-website` or substitute `frontend-transfer`.

- All prerendered public pages are visited with JavaScript disabled. Check the
  failing locale and URL for missing headings, SEO metadata, cache headers,
  cookies and ISR changes. The website also validates translation keys, ICU
  arguments and rich text. The CLI example uses a literal `<code>` placeholder,
  and feature descriptions may use optional `<badge>` formatting.
- Representative routes run in a 375 px light mobile viewport and a 1366 px
  dark desktop viewport, including Chinese and right-to-left Arabic. Horizontal
  overflow, browser errors, broken keyboard navigation and eager video or
  Tailcat downloads fail the job. Screenshots support manual visual review.
- Axe checks WCAG 2.0 and 2.1 A/AA rules. Critical findings always fail.
  Serious findings fail above the per-rule, page and viewport counts in
  `e2e/frontend/axe-baseline.json`. Missing entries have a zero allowance.
  Inspect the affected elements in `audit.json` and reduce counts as issues
  are fixed. Equal counts can hide a change in which elements are affected.

## Initial download budgets

Each sample uses a fresh Chromium context. The check sums encoded response
bodies reported by browser resource timing through network idle, including
navigation and prefetches. The JavaScript column counts `.js` resources.
One kB is 1,000 bytes. These limits allow growth over the measured production
build while catching large regressions without relying on CI runner speed.

| Sample                                      |  Total | JavaScript |
| ------------------------------------------- | -----: | ---------: |
| Website home in English, Chinese and Arabic | 450 kB |     285 kB |
| Other sampled website pages                 | 350 kB |     255 kB |
| Transfer site                               | 250 kB |     175 kB |

When a budget fails, inspect the trace for new scripts, fonts, images or
prefetches. Include measured costs and the reason in the PR if a budget needs
to change.
