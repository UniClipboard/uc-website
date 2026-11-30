import { expect, test } from "@playwright/test";

const library = ".herdr-project/uni-t-0058/library";

test("first-fold headings remain visible without hydration", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  // Allow inline streamed HTML placement but block every hydration bundle.
  await page.route(/\/_next\/static\/.*\.js/, (route) => route.abort());
  const results = [];
  for (const path of [
    "/",
    "/download",
    "/sponsor",
    "/blog",
    "/blog/language-fixture",
    "/changelog",
    "/ar",
    "/ar/download",
    "/ar/sponsor",
    "/ar/blog",
    "/ar/changelog/9.8.7",
    "/hi/download",
  ]) {
    await page.goto(`http://localhost:3158${path}`);
    const heading = page.locator("h1:visible").first();
    await expect(heading).toBeVisible();
    const hidden = await heading.evaluate((node) => {
      let element: Element | null = node;
      while (element) {
        if (getComputedStyle(element).opacity === "0") return true;
        element = element.parentElement;
      }
      return false;
    });
    expect(hidden, `${path} heading must not depend on hydration`).toBe(false);
    results.push({
      path,
      heading: await heading.innerText(),
      opacityVisible: !hidden,
    });
  }
  await page.screenshot({ path: `${library}/no-hydration-hi-download.png` });
  await test.info().attach("no-hydration-headings", {
    body: JSON.stringify(results, null, 2),
    contentType: "application/json",
  });
  await context.close();
});

test("RTL download tabs preserve FlareRelease installer URLs", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/ar/download");
  const results = [];
  for (const { id, product, suffix } of [
    { id: "mac", product: "desktop", suffix: "-darwin-arm64.dmg" },
    { id: "win", product: "desktop", suffix: "-windows-amd64-setup.exe" },
    { id: "linux", product: "desktop", suffix: "-linux-amd64.deb" },
    { id: "android", product: "android", suffix: "-arm64-v8a.apk" },
  ]) {
    await page.locator(`#platform-tab-${id}`).click();
    const link = page
      .locator('[role="tabpanel"]')
      .locator(`a[href$="${suffix}"]`);
    await expect(link).toBeVisible();
    const href = await link.getAttribute("href");
    const url = new URL(href!);
    expect(url.origin).toBe("https://release.uniclipboard.app");
    expect(url.pathname).toMatch(
      new RegExp(`^/artifacts/${product}/\\d+\\.\\d+\\.\\d+/build\\.\\d+/`),
    );
    results.push({ id, href });
  }
  await page.locator("#platform-tab-ios").click();
  await expect(
    page
      .locator(
        '[role="tabpanel"] a[href="https://testflight.apple.com/join/nyNQ8dQe"]',
      )
      .first(),
  ).toBeVisible();
  for (const code of await page.locator("pre, code").all()) {
    expect(
      await code.evaluate((node) => getComputedStyle(node).direction),
    ).toBe("ltr");
  }
  await test.info().attach("installer-urls", {
    body: JSON.stringify(results, null, 2),
    contentType: "application/json",
  });
});

for (const locale of ["de", "ar", "hi", "ja"]) {
  test(`${locale} tablet navigation and mobile language panel`, async ({
    page,
  }) => {
    for (const width of [768, 1024]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/${locale}/download`);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(1);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${locale}`);
    await page.screenshot({ path: `${library}/${locale}-390-first-fold.png` });
    // Below `sm` the header shows a language button that opens a bottom sheet.
    const trigger = page.getByTestId("language-sheet-trigger");
    await trigger.click();
    const sheet = page.getByRole("dialog");
    await expect(sheet.locator('[data-locale="en"]')).toBeVisible();
    await expect(sheet.locator(`[data-locale="${locale}"]`)).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(1);
    await page.screenshot({
      path: `${library}/${locale}-390-language-panel.png`,
    });
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(trigger).toBeFocused();
  });
}
