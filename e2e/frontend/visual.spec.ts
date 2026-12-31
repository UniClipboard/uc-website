import { expect, type Page, test } from "@playwright/test";

import { comparePixels, reviewReason } from "./pixels";
import { homepages, paths, profiles, referencePort, transfer } from "./samples";
import reviews from "./visual-reviews.json";

const site = transfer ? "transfer" : "website";
// Repaint complete tiles on both sides of the comparison. Opening the mobile
// menu or a transfer popover can otherwise change antialiasing at curved edges.
test.use({ launchOptions: { args: ["--disable-partial-raster"] } });

const screens = {
  ...profiles,
  compact: { width: 320, height: 680, colorScheme: "dark" },
  tablet: { width: 768, height: 1024, colorScheme: "light" },
  wide: { width: 1440, height: 960, colorScheme: "light" },
} as const;
type State = "page" | "menu" | "languages" | "empty";
type Scene = { screen: keyof typeof screens; path: string; state: State };
const scenes: Scene[] = [];
for (const screen of ["mobile", "desktop"] as const) {
  for (const path of paths) scenes.push({ screen, path, state: "page" });
  scenes.push({ screen, path: "/", state: "languages" });
}
for (const screen of ["compact", "tablet", "wide"] as const)
  scenes.push({ screen, path: "/", state: "page" });
scenes.push({ screen: "desktop", path: "/", state: "empty" });
if (!transfer)
  scenes.push(
    { screen: "mobile", path: "/", state: "menu" },
    { screen: "desktop", path: "/", state: "menu" },
  );

async function interact(page: Page, { state, screen }: Scene) {
  if (state === "page") return;
  const mobile = screen === "mobile";
  if (state === "menu") {
    const trigger = mobile
      ? page.getByTestId("menu-toggle")
      : page.locator('nav button[aria-haspopup="menu"]');
    await trigger.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole(mobile ? "dialog" : "menu")).toBeVisible();
    return;
  }
  const trigger = transfer
    ? page.locator(".transfer-lang-trigger")
    : page.getByTestId(mobile ? "language-sheet-trigger" : "language-trigger");
  await trigger.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  if (state === "empty") {
    const input = page
      .getByRole("dialog")
      .getByRole(transfer ? "searchbox" : "combobox");
    await expect(input).toBeFocused();
    await input.fill("zzzzzz");
    await expect(
      page
        .getByRole(transfer ? "dialog" : "listbox")
        .getByRole(transfer ? "link" : "option"),
    ).toHaveCount(0);
  }
}

async function capture(page: Page, origin: string, scene: Scene) {
  const url = origin + scene.path;
  const response = await page.goto(url);
  expect(response?.status(), url).toBe(200);
  await expect(page).toHaveURL(url);
  await expect(page.locator("html")).toHaveClass(
    new RegExp(`\\b${screens[scene.screen].colorScheme}\\b`),
  );
  await expect(page.locator("main h1")).toBeInViewport();
  // Two degraded builds can be pixel-identical. Verify the actual fixture
  // reached each build before accepting the visual comparison.
  if (!transfer && homepages.includes(scene.path)) {
    const schemas = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    expect(schemas.flatMap((text) => JSON.parse(text))).toContainEqual(
      expect.objectContaining({
        softwareVersion: "9.8.7",
        interactionStatistic: expect.objectContaining({
          userInteractionCount: 2345,
        }),
      }),
    );
  }
  if (!transfer && scene.path === "/download") {
    for (const product of ["desktop", "android"])
      await expect(
        page.locator(`main a[href*="/artifacts/${product}/9.8.7/"]`).first(),
      ).toBeAttached();
  }
  await page.waitForLoadState("networkidle");
  await interact(page, scene);
  const fullPage = scene.state === "page";
  // Full-page screenshots don't trigger IntersectionObserver below the fold.
  // Visit each lazy scene before decoding images, then restore the header.
  if (fullPage && !transfer && homepages.includes(scene.path)) {
    for (const frame of await page.locator("#features [data-scene]").all()) {
      await frame.evaluate((el) =>
        el.scrollIntoView({ block: "center", behavior: "instant" }),
      );
      await expect(frame.locator("img").first()).toBeVisible();
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(page.locator("main h1")).toBeInViewport();
  }
  await page.evaluate(async (full) => {
    const images = [...document.images].filter(
      (img) =>
        img.getClientRects().length &&
        (full || img.getBoundingClientRect().top < innerHeight),
    );
    await Promise.all(
      images.map(async (img) => {
        img.loading = "eager";
        try {
          await img.decode();
        } catch {
          throw Error("Image failed: " + img.currentSrc);
        }
      }),
    );
    await document.fonts.ready;
  }, fullPage);
  // The canvas renderer can finish after network idle and font loading.
  // Wait for the same first paint in both builds.
  await expect(
    page.locator(
      "header nav [data-glass-host]:visible:not([data-glass-ready])",
    ),
    "The visible navigation glass layer must finish drawing before capture",
  ).toHaveCount(0, { timeout: 10_000 });
  const hasGlassDownload =
    !transfer && ["/download", "/changelog"].includes(scene.path);
  if (
    !transfer &&
    scene.path === "/download" &&
    (await page.getByRole("tablist").count())
  ) {
    // Wait for OS detection to replace the server's default selection.
    await expect(
      page.locator('main [data-ready] [role="tab"][aria-selected="true"]'),
    ).toBeVisible();
    await expect(page.getByRole("tabpanel")).toBeVisible();
  } else if (hasGlassDownload) {
    // The changelog and the old download page cache the background behind
    // the button. Measure it after the fonts and the first canvas paint.
    const release = page.locator(
      "main > section:first-child a[data-glass-host]",
    );
    await expect(release).toHaveAttribute("data-glass-ready", "", {
      timeout: 10_000,
    });
    await release.evaluate((el) =>
      el.dispatchEvent(new Event("glass-measure")),
    );
  }
  if (scene.state !== "page" || hasGlassDownload) {
    await page.evaluate(async () => {
      await Promise.all(
        document
          .getAnimations()
          .filter(
            (a) =>
              a.playState === "running" &&
              a.effect?.getComputedTiming().iterations !== Infinity,
          )
          .map((a) => a.finished.catch(() => {})),
      );
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );
    });
  }
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow, "horizontal overflow in CSS pixels").toBeLessThanOrEqual(1);
  const shot = () =>
    page.screenshot({
      fullPage,
      animations: "disabled",
      caret: "hide",
      scale: "css",
    });
  const deadline = Date.now() + 10_000;
  let previous = await shot();
  for (;;) {
    const next = await shot();
    if (previous.equals(next)) return next;
    if (Date.now() >= deadline) {
      for (const [name, body] of Object.entries({ previous, next }))
        await test.info().attach(`unstable-${name}.png`, {
          body,
          contentType: "image/png",
        });
      throw Error(
        `Unstable rendering at ${url}. Inspect the last two frames, animations, deferred content and fonts.`,
      );
    }
    previous = next;
  }
}

for (const scene of scenes) {
  const { screen, path, state } = scene;
  const { width, height, colorScheme } = screens[screen];
  const touch = width < 768;
  const id = [
    site,
    screen,
    path === "/" ? "home" : path.slice(1).replaceAll("/", "-"),
    state,
  ].join(".");
  test.describe(id, () => {
    test.use({
      viewport: { width, height },
      deviceScaleFactor: 1,
      isMobile: touch,
      hasTouch: touch,
      colorScheme,
      timezoneId: "UTC",
      contextOptions: { reducedMotion: "reduce" },
    });
    test("pixels", async ({ page, baseURL, browser }, info) => {
      test.setTimeout(60_000);
      if (!process.env.UI_REFERENCE || !process.env.UI_BASE || !baseURL)
        throw Error("Run bun run check:ui " + site + " to build the reference");
      const reference = await browser.newPage();
      let expected: Buffer;
      try {
        expected = await test.step("Reference", () =>
          capture(reference, `http://localhost:${referencePort}`, scene));
      } finally {
        await reference.close();
      }
      const actual = await test.step("Candidate", () =>
        capture(page, baseURL, scene));
      const { diff, ...delta } = await comparePixels(
        expected,
        actual,
        process.env.UI_BASE + ":" + id,
      );
      const reason = reviewReason(
        (reviews as Record<string, unknown>)[id],
        delta.digest,
      );
      const bounds = delta.bounds;
      const nearby =
        bounds &&
        (await page.evaluate(
          ({ left, top, right, bottom }) =>
            [
              ...document.querySelectorAll(
                "main,nav,section,footer,h1,h2,h3,button,a,img,[role]",
              ),
            ]
              .filter((el) => {
                const r = el.getBoundingClientRect();
                return (
                  r.width &&
                  r.height &&
                  r.left <= right &&
                  r.right > left &&
                  r.top <= bottom &&
                  r.bottom > top
                );
              })
              .slice(0, 12)
              .map((el) => ({
                tag: el.tagName,
                id: el.id,
                role: el.getAttribute("role"),
                text: (el.getAttribute("aria-label") || el.textContent || "")
                  .trim()
                  .slice(0, 60),
                rect: el.getBoundingClientRect().toJSON(),
              })),
          bounds,
        ));
      await info.attach("pixels.json", {
        contentType: "application/json",
        body: JSON.stringify({
          id,
          ...scene,
          width,
          height,
          colorScheme,
          ...delta,
          nearby,
          reason,
        }),
      });
      if (diff) {
        for (const [name, body] of Object.entries({ expected, actual, diff }))
          await info.attach(`${id}-${name}.png`, {
            body,
            contentType: "image/png",
          });
        expect(
          reason,
          `${id}: ${delta.changed} changed pixels at ${JSON.stringify(bounds)}. Inspect the diff in the report. Digest ${delta.digest}`,
        ).toBeTruthy();
      }
    });
  });
}
