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
on `localhost` ports 39328–39331. Install Git and tar and make sure
`origin/main` is current. Set `UI_BASE` to compare to another trusted local
commit. The runner installs and executes that revision's build scripts.

```sh
bun install --frozen-lockfile
bun x playwright install --with-deps --only-shell chromium
bun run check:frontend website

(cd apps/try && bun install --frozen-lockfile)
bun run check:frontend transfer
```

The website uses a temporary SQLite database with seeded articles and releases.
The transfer check also runs the existing HTTP suite, including WASM integrity
and privacy headers. The checks exercise public pages without signing in,
sending files or using the production database.

## P0 counterexamples

These checks exercise the candidate against explicit design rules, even
when the base has the same bug. Both full frontend jobs include them.
Pixel reviews cannot excuse a failed rule. Use the same installation
steps as above. A focused run builds only the candidate.

```sh
bun run check:cases website --list
bun run check:cases website
bun run check:cases transfer
bun run check:cases website UI-NAV-002
bun run check:cases website UI-NAV-002-768 --built
```

The optional filter matches an exact case ID or ID plus width. `--list`
prints the selected records as JSON without starting a build. `--built`
reuses an existing standalone build for quick detector edits. Rebuild after
changing application code, styles, translations or data. Run the full gate
before handoff. The runner rejects unknown IDs and missing observations.

| Risk | IDs | Evidence |
| --- | --- | --- |
| Obstruction | UI-COVER-001…004 | Navigation and heading rectangles, five hit tests on RTL dialog controls, scrolling a short landscape menu and dismissal |
| Truncation | UI-TEXT-001…004 | Chinese and German text ranges, clipping ancestors, long filename ellipsis, full name and removal, Brazilian Portuguese language switcher at 1151–1153 px |
| Responsive layout | UI-NAV-001…003 | Header bounds and pairwise control intersections around 640, 768 and 1120 CSS px, German labels, download access and scroll restoration on resize |
| Interaction | UI-STATE-001…005 | Pending lookup, expired code, attachment limit and empty submissions, with recovery |
| Accessibility | UI-A11Y-001…004 | Dark-mode Send button contrast via axe, keyboard traversal and visible outline on each language trigger |

The browser blocks external traffic in these cases. A synthetic code lookup
returns a controlled 404. File fixtures are small in-memory buffers. No
pairing succeeds, and no file is sent. Use a separate fixture if an added
case needs another response.

### Reading a failure

Read `playwright-report/counterexamples-<site>/results.json` after each
run. It contains the selected IDs, invariant, viewport, target, observations,
failing phase and fresh rerun command. The HTML report in `cases-<site>`
(focused) or `frontend-<site>` (full) includes the injected screenshot and
failure trace. An injected screenshot deliberately shows broken UI.

| Phase | What to investigate |
| --- | --- |
| setup | Route, content, focus, fixture or interaction did not reach the required state |
| clean | The actual page violates the rule before injection |
| inject / injected | The fault did not trigger exactly its declared violation. Check the injector, selector and detector independently |
| restored | Undo did not restore a valid layout or the page is unstable |
| recovery | The next real interaction failed, such as removing an attachment or clearing an error |
| missing | The registered test did not finish with evidence |

### Adding a regression

1. Reproduce the defect on a trusted build. Record the smallest failing
   state and its neighbouring widths. For example, the old German header
   extended 258 px beyond its container at 768 px despite a normal document
   scroll width. `UI-NAV-002` now checks the controls against their container.
2. Extend [registry.ts](../e2e/frontend/counterexamples/registry.ts) with
   the related width or a new permanent `UI-AREA-001` style ID. Include a
   user-visible invariant, site, path, widths, theme, state, target and rule.
   Keep previous cases. Use a stable locator that resolves to one element.
3. Reuse or extend [states.ts](../e2e/frontend/counterexamples/states.ts)
   to reach and recover from the interaction. Add a measurement with
   diagnostics in [geometry.ts](../e2e/frontend/counterexamples/geometry.ts)
   and a corresponding page-local mutation in
   [faults.ts](../e2e/frontend/counterexamples/faults.ts) for a new rule.
   Restore exact inline styles or attributes in the undo callback.
4. Show the new clean check failing against the defect, then fix the UI.
   The same test must pass cleanly, detect the exact injected fault and
   pass after undo. The runner checks recovery separately. Include the ID,
   measurements and final full-gate results in the PR. Add a paired pixel
   scene too when the visual appearance matters.

## Pixel gate

The PR job builds the base SHA from a temporary Git archive and the proposed
merge from the checkout. Manual CI compares to the first parent. Each build
uses its own frozen lockfile. Website builds use separate seeded databases.
`e2e/frontend/feeds.cjs` supplies fixed GitHub stars and download releases
only during these builds. The gate verifies that both pages received them.
Both revisions use the same Chromium, local fonts, UTC, English browser preferences, CSS
pixel scale and reduced motion. CI installs Noto CJK for Chinese. Local and
CI pixels can differ, so use the CI evidence when reviewing a PR.

| Coverage | Website | Transfer |
| --- | ---: | ---: |
| Full pages at 375 × 812 light and 1366 × 900 dark | 32 | 10 |
| Home at 320 × 680 dark, 768 × 1024 light and 1440 × 960 light | 3 | 3 |
| Language picker at both primary sizes and desktop empty search | 3 | 3 |
| Mobile navigation and desktop resources menu | 2 | 0 |

The full-page samples include English, Chinese and Arabic RTL. Overlays
use viewport captures so fixed layers retain their actual placement. The
test waits for the expected state, image decoding, fonts and the visible
navigation glass layer's first paint. Both download builds remeasure the
clear release button after the fonts load. Overlays finish their transitions
before capture. Chromium repaints complete tiles in transfer pixel tests.
Each capture requires two consecutive
identical frames within a 10-second sampling window. Unstable rendering
fails and attaches the last two frames. Every changed RGBA pixel counts, including
antialiasing and added or missing rows. The tolerance is zero. The separate
download audit uses its own context without forced image loading.

### Iterate on a change

```sh
bun run check:ui website
bun run check:ui website website.mobile.home.languages
bun run check:ui transfer 'receive|languages'
```

The optional last argument is a Playwright title regex. Filtering limits
browser tests and still builds both revisions. A missing ref, build error,
missing page or empty selection fails the command. Check the process exit
code first. A build failure can precede report generation.

1. Read `playwright-report/pixels-<site>/results.json` and open the listed
   PNGs beside it. Red marks changed pixels. Bounds are inclusive, measured
   from the top left. `nearby` lists intersecting candidate elements, which
   may be empty for removed content or backgrounds. Use the HTML trace for
   failed state transitions. Each run replaces that site's report.
2. Inspect spacing, type wrapping, contrast, focus, clipping, reading order,
   imagery and whether the primary action remains clear. Look at both the
   whole page and the diff at 100%. A match can preserve an existing defect.
3. Fix the responsible component or shared token, run the scene's `rerun`
   command and finish with `check:frontend` for each affected site. For
   unstable frames, find the changing resource or state and wait for a
   meaningful condition. Keep thresholds and assertions intact.
4. For a missed regression, add a route to `e2e/frontend/samples.ts` or a
   focused state in `visual.spec.ts`. Reproduce against the broken revision
   and prove the fix. Add a candidate-only behavioral assertion for a new
   route or interaction that has no equivalent on the base. Once it is on
   main, include it in the paired scenes. Keep fixtures deterministic and
   use local data only. The full suite also tests the comparator with a
   one-pixel change, its reversal, review mismatches and a resized image.

### Review intended changes

For an intentional change, inspect all three images and include the evidence
and rationale in the PR. Record only the specific reviewed changes in
`e2e/frontend/visual-reviews.json`. For example, replace the placeholder
below with the scene's CI digest. Key reviews by the `platform` field in
`results.json`. Inspect each platform's reference, candidate and diff
independently. Keep a separate `win32` entry alongside `linux` when both
have intentional differences. A clean comparison needs no entry.

```json
{
  "website.mobile.home.languages": {
    "linux": {
      "digest": "<digest from results.json>",
      "reason": "Increase the language sheet close target while preserving the visible rows."
    }
  }
}
```

The digest binds the scene, base commit, dimensions and both decoded images.
Another pixel change or base update requires fresh review. A blank reason
fails. Replace obsolete entries when recording a new review. Approved
differences remain visible in CI. This file is reviewable code and does
not authenticate a reviewer. Use repository PR review and required status
checks for merge enforcement. No job writes snapshots or pushes commits.

## Review failures

Open the Actions summary for per-page numbers and pixel failures. Download
`frontend-quality` within seven days. The `pixels-<site>` folder contains
the JSON report and named PNGs. Open the HTML report for screenshots, axe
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
