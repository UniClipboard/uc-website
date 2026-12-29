# Agent Instructions

UniClipboard marketing site — Next.js App Router, `bun`, Drizzle/SQLite, next-intl, Clerk (admin).

## Commands
| Task | Command |
|------|---------|
| Typecheck | `bun run typecheck` |
| Lint | `bun run lint` |
| Build / inspect route table | `bun run build` |
| Pixel comparison | `bun run check:ui website` or `bun run check:ui transfer` |
| P0 counterexamples | `bun run check:cases website` or `bun run check:cases transfer` |
| Full frontend gate | `bun run check:frontend website` or `bun run check:frontend transfer` |

## UI regression loop

- For public UI work, see [frontend checks](docs/frontend-checks.md). Test both sites for shared changes. Local comparisons use `origin/main` unless `UI_BASE` names another trusted commit.
- Read `playwright-report/pixels-<site>/results.json`. Open each failed scene's expected, actual and diff images. Check the coordinates against the reported DOM rectangles and identify the originating component.
- Fix the cause, run the scene's `rerun` command, then rerun the full affected gate. If a defect escaped, add the smallest reproducing state or assertion and demonstrate that it catches the original defect. Keep that test.
- Never auto-accept pixels, weaken budgets, mask a regression or edit the reference build. For intended visual changes, document each reviewed scene and design reason as described in the guide. Report the base, remaining differences and any untested states.

### RSI maintenance

- Before UI work, use `bun run check:cases <site> --list` to find related IDs in [the registry](e2e/frontend/counterexamples/registry.ts). Follow [the counterexample guide](docs/frontend-checks.md#p0-counterexamples). Check both pixel and counterexample reports.
- For each escaped UI defect, reproduce it before the fix. Retain the smallest real route, state, theme, width and affected neighbours. Extend the related case or add a permanent ID. Define what must remain true and a reversible fault that breaks exactly that rule.
- Require clean state, the predicted failure during injection, clean restoration and working recovery. A missed injection means the detector needs work. Never waive a P0 using pixel review, skip a case, or pass by changing its expected failure to match an unrelated error.
- Re-run the affected ID after fixing the cause. Finish with fresh full gates. In the handoff record case IDs, before/after evidence, detection gaps and how to reproduce. Use synthetic data and local stubs only.

## Rendering & Performance (must follow)

Production runs on primaryserver with Docker Compose. Keep public pages static
and cached to limit request-time CPU and database reads. Prior art: `git log --grep=perf`.

- Public `[locale]` pages MUST stay static — never `export const dynamic = "force-dynamic"`, and never read `headers()`, `cookies()`, or `searchParams`. Any one opts the whole subtree into per-request SSR.
- Locale is primed once in `src/app/[locale]/layout.tsx` (`generateStaticParams` + `setRequestLocale`). Do not call `setRequestLocale` per page or resolve locale from headers.
- Public pages MUST set explicit ISR: `export const revalidate = N` (home `3600`; content/hub/list pages `1800`; tag-invalidated detail pages that rarely change, such as changelog versions, `86400`).
- Do not start DB writes or external syncs (`after(...)`) from a public render path; every ISR regeneration would repeat them. Use the cron or admin routes.
- DB-backed public data MUST be read through `unstable_cache` with a cache tag (e.g. `SPONSORS_PUBLIC_CACHE_TAG`, `articleCacheTag`). Never query the DB directly in a public render path.
- Every admin mutation route that changes cached public data MUST call `revalidateTag(...)` for that tag — see `src/app/api/admin/**`.
- Cache expensive transforms (markdown / Shiki render) via `unstable_cache` keyed on content identity + the same tag.
- `opengraph-image.tsx` routes MUST `export ... generateStaticParams` so images are prebuilt, not rendered per request.
- Admin / authed pages use `export const dynamic = "force-dynamic"` — direct `export const`, never a re-export (Next.js silently ignores the re-export form).

## LCP / Assets
- Do not wrap first-fold / LCP content in `AnimateIn` — it hides the LCP element until hydration. Keep above-the-fold content SSR-visible.
- Use `next/image` with `priority` for LCP images.
- Do not ship unused bytes (no CJK font subsets on Latin pages); register heavy deps in `experimental.optimizePackageImports`.

## Middleware (`src/middleware.ts`)
- Public 2xx responses: strip the `NEXT_LOCALE` Set-Cookie and set `public, s-maxage=1800, stale-while-revalidate=86400` so CDNs cache them. Keep cookies on 3xx redirects and on `/admin`.
- Middleware matches only pages and `/api/admin/*`; do not extend it to other API routes.

## Verify
- After any rendering/caching change, run `bun run build` and confirm affected routes show Static (○) / SSG / ISR — not Dynamic (ƒ).

## Production deployment
- The website and `apps/try` have separate container workflows and production environments.
- Only `main` deploys production after the complete build and HTTP deployment E2E job succeeds.
- Use immutable image manifests and the server deployment program described in `docs/deployment/automatic-deployment.md`.
- Preserve the website's read-only flag, scheduler state, SQLite data, and runtime secrets during releases.
- Keep versioned static assets available across releases. Preserve the raw gzip bytes of Tailcat WASM.
- The build snapshot SSH key is read-only. Use separate forced-command deployment keys for production.
