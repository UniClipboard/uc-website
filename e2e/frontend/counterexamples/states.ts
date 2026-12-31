import { expect, type Page } from "@playwright/test";

import { MAX_ITEMS } from "../../../src/lib/web-transfer/payload";
import type { Case } from "./registry";

export async function prepare(page: Page, baseURL: string, c: Case) {
  const target = page.locator(c.target);
  const input = page.getByTestId("try-code-input-start");
  const alert = page.locator("main").getByRole("alert");
  const send = page.locator(".try-compose .try-btn");
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  // No real transfers, lookups or third-party traffic. Only a synthetic 404
  // can answer the request, including in the deliberately delayed case.
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/v1/web-pairings/resolve") {
      if (c.state === "pending") await pending;
      return route.fulfill({
        status: 404,
        headers: { "access-control-allow-origin": baseURL },
        json: {},
      });
    }
    if (url.origin !== baseURL || url.pathname.startsWith("/tailcat/"))
      return route.abort();
    await route.continue();
  });
  const response = await page.goto(c.path, { waitUntil: "networkidle" });
  expect(response?.status()).toBe(200);
  await expect(page).toHaveURL(c.path);
  await expect(page.locator("html")).toHaveClass(
    c.dark ? /\bdark\b/ : /\blight\b/,
  );
  switch (c.state) {
    case "short-menu":
      await page.getByTestId("menu-toggle").click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await target.scrollIntoViewIfNeeded();
      await expect(target).toBeInViewport({ ratio: 1 });
      break;
    case "languages":
      await (
        c.site === "website"
          ? page.getByTestId("language-sheet-trigger")
          : target
      ).press("Enter");
      await expect(page.getByRole("dialog")).toBeVisible();
      break;
    case "keyboard":
      for (let i = 0; i < 20; i++) {
        await page.keyboard.press("Tab");
        if (await target.evaluate((e) => e === document.activeElement)) break;
      }
      await expect(target).toBeFocused();
      break;
    case "file":
    case "limit":
      await page.getByTestId("try-file-input").setInputFiles(
        Array.from(
          { length: c.state === "limit" ? MAX_ITEMS + 1 : 1 },
          (_, i) => ({
            name:
              c.state === "file"
                ? "项目-" + "long-".repeat(42) + ".txt"
                : `f${i}.txt`,
            mimeType: "text/plain",
            buffer: Buffer.from("fixture"),
          }),
        ),
      );
      if (c.state === "limit") {
        await expect(send).toBeDisabled();
        await expect(alert).toBeVisible();
        await send.scrollIntoViewIfNeeded();
      }
      break;
    case "empty":
      await send.click();
      await expect(page.locator(".try-compose textarea")).toBeFocused();
      await expect(alert).toHaveText(/\S/);
      break;
    case "pending":
    case "error":
      await input.fill("123456");
      await input.press("Enter");
      if (c.state === "pending") {
        await expect(target).toBeDisabled();
        await expect(target).toHaveText(/Checking/);
      } else {
        await expect(alert).toHaveAttribute("data-reason", "expired");
        await expect(input).toHaveAttribute("aria-invalid", "true");
        await expect(input).toHaveAttribute(
          "aria-describedby",
          (await alert.getAttribute("id"))!,
        );
      }
      break;
  }
  await expect(target).toBeVisible();
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => {})),
    );
  });
  return async () => {
    release();
    switch (c.state) {
      case "language-trigger":
        await target.click();
        await expect(page.getByRole("dialog")).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(page.getByRole("dialog")).toBeHidden();
        break;
      case "short-menu":
        await page.getByTestId("menu-toggle").click();
        await expect(page.getByRole("dialog")).toHaveCount(0);
        await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
        break;
      case "languages":
        await target.click();
        await expect(page.getByRole("dialog")).toBeHidden();
        break;
      case "file":
      case "limit":
        await page.locator(".try-chip button").last().click();
        await expect(page.locator(".try-chip")).toHaveCount(
          c.state === "limit" ? MAX_ITEMS : 0,
        );
        await expect(send).toBeEnabled();
        await expect(alert).toHaveCount(0);
        break;
      case "empty":
        await page.locator(".try-compose textarea").fill("ready");
        await expect(alert).toHaveCount(0);
        break;
      case "pending":
        await expect(target).toBeEnabled();
        await expect(alert).toHaveAttribute("data-reason", "expired");
        break;
      case "error":
        await input.fill("1");
        await expect(alert).toHaveCount(0);
        break;
      case "page":
        if (c.site === "website" && c.category === "responsive") {
          const menu = page.getByTestId("menu-toggle");
          if (c.width < 1120) {
            await menu.click();
            await expect(page.getByRole("dialog")).toBeVisible();
          } else
            await expect(page.getByTestId("resources-trigger")).toBeVisible();
          await expect(
            page.locator('header a[href$="/download"]:visible').first(),
          ).toBeInViewport({ ratio: 1 });
          if (c.width === 1119) {
            await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
            await page.setViewportSize({ width: 1120, height: c.height });
            await expect(page.getByTestId("resources-trigger")).toBeVisible();
            await expect(page.locator("body")).not.toHaveCSS(
              "overflow",
              "hidden",
            );
            await expect(page.getByRole("dialog")).toHaveCount(0);
          }
        }
    }
  };
}
