import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

import { expect, type Page, test } from "@playwright/test";

import { routing as transferRouting } from "../../apps/try/src/i18n/routing";
import { metaFor } from "../../src/i18n/locale-meta";
import { routing } from "../../src/i18n/routing";

const transfer = process.env.FRONTEND_SITE === "transfer";
const root = transfer ? "apps/try" : ".";
const origin = transfer
  ? "https://try.uniclipboard.app"
  : "https://www.uniclipboard.app";
const manifest = JSON.parse(
  readFileSync(`${root}/.next/prerender-manifest.json`, "utf8"),
);
const routes: Record<
  string,
  { srcRoute: string | null; initialRevalidateSeconds: number | false }
> = manifest.routes;

test.use({
  javaScriptEnabled: false,
  viewport: { width: 390, height: 844 },
  trace: "off",
});

if (transfer) {
  test("transfer routes, privacy headers and WASM assets", async ({
    baseURL,
  }, testInfo) => {
    const path = testInfo.outputPath("http.json");
    execFileSync(process.execPath, ["apps/try/e2e/http.mjs"], {
      env: { ...process.env, TRY_E2E_URL: baseURL, TRY_E2E_RECEIPT: path },
    });
    await testInfo.attach("HTTP checks", { path });
  });
}

for (const locale of (transfer ? transferRouting : routing).locales) {
  const pages = Object.entries(routes).filter(
    ([route, entry]) =>
      route.split("/")[1] === locale &&
      entry.srcRoute?.startsWith("/[locale]") &&
      !entry.srcRoute.startsWith("/[locale]/admin") &&
      !route.endsWith("/opengraph-image") &&
      !route.endsWith("/whitepaper"),
  );
  test(`${locale} — ${pages.length} static pages without JavaScript`, async ({
    page,
  }) => {
    if (transfer) expect(pages).toHaveLength(3);
    else expect(pages.length).toBeGreaterThan(0);
    for (const [route, entry] of pages) {
      const path = route.replace(/^\/en(?=\/|$)/, "") || "/";
      await test.step(path, async () => {
        if (transfer) expect(entry.initialRevalidateSeconds).toBe(3600);
        await checkPage(page, locale, path);
      });
    }
  });
}

async function checkPage(page: Page, locale: string, path: string) {
  const response = await page.goto(path);
  if (!response) throw new Error(`No response for ${path}`);
  expect(response.status()).toBe(200);
  await expect(page).toHaveURL(path);
  const headers = response.headers();
  expect(headers["cache-control"]).toContain(
    "public, s-maxage=1800, stale-while-revalidate=86400",
  );
  expect(await response.headerValue("set-cookie")).toBeNull();
  const html = page.locator("html");
  await expect(html).toHaveAttribute(
    "lang",
    transfer ? locale : metaFor(locale).inLanguage,
  );
  await expect(html).toHaveAttribute("dir", locale === "ar" ? "rtl" : "ltr");
  await expect(page).toHaveTitle(/\S/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /\S/,
  );
  const canonical = await page
    .locator('link[rel="canonical"]')
    .getAttribute("href");
  expect(new URL(canonical ?? "").href).toBe(new URL(path, origin).href);
  await expect(
    page.locator('link[rel="alternate"][hreflang="x-default"]'),
  ).toHaveCount(1);
  for (const schema of await page
    .locator('script[type="application/ld+json"]')
    .allTextContents())
    JSON.parse(schema);

  const heading = page.locator("main h1");
  await expect(heading).toHaveText(/\S/);
  await expect(heading).toBeInViewport();
  expect(
    await heading.evaluate((element) =>
      element.checkVisibility({
        checkOpacity: true,
        checkVisibilityCSS: true,
      }),
    ),
  ).toBe(true);
  await expect(page.locator('main[aria-busy="true"]')).toHaveCount(0);
}
