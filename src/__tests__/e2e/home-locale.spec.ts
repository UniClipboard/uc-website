import { readFileSync } from "node:fs";

import { expect, type Page, test } from "@playwright/test";

import { localeMeta, localePathPrefix } from "../../i18n/locale-meta";
import type { Locale } from "../../i18n/routing";

const suffix = "?ref=one%2Ftwo&ref=three#top";
const expectNavigation = expect.configure({ timeout: 15_000 });

async function expectHome(page: Page, locale: Locale, tail = "") {
  const url = (localePathPrefix(locale) || "/") + tail;
  const { title, titleLine2 } = JSON.parse(
    readFileSync(`messages/${locale}.json`, "utf8"),
  ).landing.hero;
  // Wait for the final document and its client header before accepting the
  // initial English HTML, which can otherwise mask a late redirect.
  await expectNavigation(page).toHaveURL(url);
  await expectNavigation(
    page.locator("header button[title]").first(),
  ).toBeAttached();
  await expect(page).toHaveURL(url);
  await expect(page.locator("html")).toHaveAttribute(
    "lang",
    localeMeta[locale].inLanguage,
  );
  const heading = page.locator("main h1");
  await expect(heading).toBeVisible();
  // Mobile Chinese punctuation is screen-reader-only. innerText can insert
  // a layout-dependent line break before it, while textContent keeps it intact.
  await expect(heading).toContainText(title);
  await expect(heading).toContainText(titleLine2);
  await test.info().attach("home", {
    contentType: "application/json",
    body: JSON.stringify({
      languages: await page.evaluate(() => navigator.languages),
      url: page.url(),
      lang: await page.locator("html").getAttribute("lang"),
      heading: await heading.innerText(),
    }),
  });
}

for (const [browserLocale, expected] of [
  ["zh-CN", "zh"],
  ["zh-Hans-SG", "zh"],
  ["zh-TW", "zh-TW"],
  ["zh-HK", "zh-TW"],
  ["zh-Hant-MO", "zh-TW"],
  ["en-US", "en"],
  ["ja-JP", "ja"],
  ["ko-KR", "ko"],
  ["pt-PT", "pt-BR"],
  ["pt-BR", "pt-BR"],
  ["ar-EG", "ar"],
  ["hi-IN", "hi"],
  ["fr-CA", "fr"],
  ["ru-RU", "ru"],
  ["de-CH", "de"],
  ["es-MX", "es"],
  ["it-IT", "en"],
] as const) {
  test.describe(browserLocale, () => {
    test.use({ locale: browserLocale });
    test(`a fresh home visit resolves to ${expected}`, async ({ page }) => {
      const documents: string[] = [];
      page.on("request", (request) => {
        if (request.resourceType() === "document")
          documents.push(request.url());
      });
      const response = await page.goto("/", { waitUntil: "commit" });
      expect(response?.status()).toBe(200);
      expect((await response?.headerValue("set-cookie")) ?? "").not.toContain(
        "NEXT_LOCALE",
      );
      await expectHome(page, expected);
      expect(documents.length).toBeLessThanOrEqual(2);
      expect(await page.context().cookies()).not.toContainEqual(
        expect.objectContaining({ name: "NEXT_LOCALE" }),
      );
    });
  });
}

test("use the first supported browser language and keep the query and fragment", async ({
  page,
}) => {
  // Playwright's locale setting only supplies a single language.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "languages", {
      value: ["it-IT", "fr-CA", "zh-TW", "en-US"],
    });
  });
  await page.goto("/" + suffix, { waitUntil: "commit" });
  await expectHome(page, "fr", suffix);
  // A shortened English Accept-Language header must not undo an explicit /en.
  await page.goto("/en" + suffix);
  await expectHome(page, "en", suffix);
});

test.describe("a Chinese browser", () => {
  test.use({ locale: "zh-CN" });

  test("redirects before hydration without losing URL state", async ({
    page,
  }) => {
    await page.route(/\/_next\/static\/.*\.js/, (route) => route.abort());
    await page.goto("/" + suffix, { waitUntil: "commit" });
    await expectNavigation(page).toHaveURL("/zh" + suffix);
    await expect(page.locator("main h1")).toBeVisible();
  });

  test("fall back to the primary language when the language list is empty", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "languages", { value: [] });
    });
    await page.goto("/", { waitUntil: "commit" });
    await expectHome(page, "zh");
  });

  test("ignore an obsolete locale cookie", async ({ page, baseURL }) => {
    await page
      .context()
      .addCookies([{ name: "NEXT_LOCALE", value: "it", url: baseURL! }]);
    await page.goto("/", { waitUntil: "commit" });
    await expectHome(page, "zh");
  });

  test("a mobile selection keeps the fragment and overrides the browser", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/zh#top");
    await expectHome(page, "zh", "#top");
    await page.getByTestId("language-sheet-trigger").click();
    await page.getByRole("dialog").locator('[data-locale="en"]').click();
    await expectHome(page, "en", "#top");
    await page.reload();
    await expectHome(page, "en", "#top");
  });

  test("explicit links and unrelated pages keep their language", async ({
    page,
  }) => {
    await page.goto("/ja" + suffix);
    await expectHome(page, "ja", suffix);
    await page.goto("/en" + suffix);
    await expectHome(page, "en", suffix);
    await page.context().clearCookies();
    await page.goto("/download");
    await expect(page.locator("header button[title]").first()).toBeAttached();
    await expect(page).toHaveURL("/download");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("main h1").first()).toBeVisible();
  });

  test("the picker overrides detection on reload and future home visits", async ({
    page,
  }) => {
    test.slow();
    await page.goto("/zh" + suffix);
    await expectHome(page, "zh", suffix);
    for (const locale of ["en", "ja"] as const) {
      await page.getByTestId("language-trigger").click();
      await page.locator(`[data-locale="${locale}"]`).click();
      await expectHome(page, locale, suffix);
      await page.reload();
      await expectHome(page, locale, suffix);
      await page.goto("/" + suffix, { waitUntil: "commit" });
      await expectHome(page, locale, suffix);
    }
    await page.goto("/fr");
    await expectHome(page, "fr");
    await page.goto("/", { waitUntil: "commit" });
    await expectHome(page, "ja");
  });
});
