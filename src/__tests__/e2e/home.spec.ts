import { expect, test } from "@playwright/test";

test.use({ locale: "en-US" });

test("has title", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle(/UniClipboard/);
});

test.describe("static first views", () => {
  test.use({ javaScriptEnabled: false });

  for (const path of [
    "/",
    "/download",
    "/blog",
    "/compare",
    "/use-cases",
    "/changelog",
  ]) {
    test(`${path} shows its heading without JavaScript`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("main h1").first()).toBeVisible();
    });
  }
});

test("the hero uses one cover and defers the movie until play", async ({
  page,
}) => {
  const media: string[] = [];
  page.on("request", (request) => {
    if (/unic-hero-.*\.(webp|mp4)/.test(request.url())) {
      media.push(request.url());
    }
  });
  await page.goto("/");
  const video = page.locator("#top video");
  await expect(video).toHaveAttribute("preload", "none");
  await expect(video).not.toHaveAttribute("src");
  await expect(video).not.toHaveAttribute("poster");
  await expect(page.locator('#top img[src*="unic-hero-"]')).toBeVisible();
  expect(media).toHaveLength(1);
  expect(media[0]).toContain(".webp");
});
