import { expect, test } from "@playwright/test";

test.skip(process.env.FRONTEND_SITE === "transfer", "Marketing homepage only");
test.use({ contextOptions: { reducedMotion: "reduce" } });

test("quick start keeps the download and shortcut in sync", async ({
  page,
}) => {
  await page.goto("/zh#how-it-works");
  const guide = page.locator("#how-it-works");
  const steps = guide.getByRole("listitem");
  await expect(steps).toHaveCount(3);
  await expect(steps.last()).toContainText("可选");
  await expect(guide).toContainText("设置 → 存储与备份");

  const link = guide.getByRole("link");
  const mac = guide.getByRole("radio", { name: "macOS" });
  await mac.check();
  await expect(link).toHaveAttribute("href", "/zh/download#platform-mac");
  await expect(steps.nth(1)).toContainText("Control+Command+V");
  await mac.press("ArrowRight");
  await expect(guide.getByRole("radio", { name: "Windows" })).toBeChecked();
  await expect(link).toHaveAttribute("href", "/zh/download#platform-win");
  await expect(steps.nth(1)).toContainText("Ctrl+Alt+V");
  await expect(guide.locator("kbd")).toHaveText(["Ctrl", "Alt", "V"]);

  await page.setViewportSize({ width: 375, height: 812 });
  await guide.getByRole("radio", { name: "Linux" }).check();
  await expect(link).toHaveAccessibleName("下载 Linux 版");
  await expect(link).toHaveAttribute("href", "/zh/download#platform-linux");
  await link.click();
  await expect(page.locator("#platform-linux")).toBeInViewport();
});

test("all seven feature sections show product closeups without trial prompts", async ({
  page,
}) => {
  await page.goto("/zh#features");
  for (const [id, name] of [
    ["history", "history"],
    ["floating-stack", "stack"],
    ["sync", "sync"],
    ["action-cue", "cue"],
    ["actions", "actions"],
    ["local-control", "audit"],
    ["cli", "cli"],
  ]) {
    const section = page.locator(`#${id}`);
    await section.scrollIntoViewIfNeeded();
    const scene = section.locator(`[data-scene="${name}"]`);
    await expect(scene).toBeInViewport();
    await expect(scene.locator("img").first()).toBeVisible();
    for (const image of await scene.locator("img").all()) {
      await image.evaluate((img: HTMLImageElement) => img.decode());
    }
  }
  await expect(page.locator('#history img[src*="search-zh"]')).toHaveCount(1);
  await expect(page.locator('#sync img[src*="phone-zh"]')).toHaveCount(1);
  await expect(page.locator('#local-control img[src*="audit-zh"]')).toHaveCount(
    1,
  );
  const features = page.locator("#features");
  await expect(features.locator('img[src$=".gif"]')).toHaveCount(0);
  await expect(
    features.locator('dialog, [aria-haspopup="dialog"], a[href*="/try"]'),
  ).toHaveCount(0);
  await expect(features.locator("section:not(#cli) button")).toHaveCount(0);
  await expect(
    features.getByText(/试试|查看审计示例|观看顺序粘贴演示|查看桌面截图/),
  ).toHaveCount(0);
  await expect(features.locator("#sync")).toContainText("配对同步");
  await expect(features.locator("#sync")).toContainText("6 位取件码");
  const plugins = features.locator("#actions");
  await expect(plugins).toContainText("插件市场");
  await expect(plugins).toContainText("Lua 或 Go");
  await expect(plugins.getByRole("listitem")).toHaveCount(3);
  await expect(plugins).toContainText("Wormhole");
  await expect(plugins).toContainText("WebDAV");
  await expect(plugins.locator('img[src*="actions-zh"]')).toHaveCount(1);
  await expect(features.locator("#local-control")).toContainText(
    "审计默认关闭",
  );
  await expect(
    features.locator('#local-control a[href$="/privacy"]'),
  ).toBeVisible();
  await expect(features.locator("#cli button")).toBeVisible();
});

test("a partially visible feature waits on its poster", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto("/");
  // Control visibility independently of anchor scrolling and hero layout.
  const history = page.locator('#history [data-scene="history"]');
  await history.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await expect(history).toBeInViewport({ ratio: 0.8 });
  const search = page.locator("#history img");
  await expect(search).toHaveAttribute("src", /history-en\..+\.gif$/);
  const stack = page.locator("#floating-stack img");
  await expect(stack).toBeInViewport();
  await expect(stack).not.toBeInViewport({ ratio: 0.8 });
  await expect(stack).toHaveAttribute("src", /stack-en\..+\.webp$/);
  await stack.scrollIntoViewIfNeeded();
  await expect(stack).toHaveAttribute("src", /stack-en\..+\.gif$/);
});

test("product GIFs load on scroll, stay mounted, and respect motion changes", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith(".gif")) requests.push(request.url());
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/zh");
  const frames = page.locator("#features [data-scene]");
  await expect(frames).toHaveCount(7);
  expect(requests).toEqual([]);

  for (const name of [
    "history",
    "stack",
    "sync",
    "cue",
    "actions",
    "audit",
    "cli",
  ]) {
    const frame = page.locator(`[data-scene="${name}"]`);
    await frame.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    const gif = frame.locator('img[src$=".gif"]');
    const asset = name === "cli" ? "cli" : name + "-zh";
    await expect(gif).toHaveAttribute("src", new RegExp("/" + asset + "[.]"));
    await gif.evaluate((image: HTMLImageElement) => image.decode());
  }

  await frames.first().scrollIntoViewIfNeeded();
  await expect(frames.locator('img[src$=".gif"]')).toHaveCount(7);
  expect(requests).toHaveLength(7);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(frames.locator('img[src$=".gif"]')).toHaveCount(0);
  await expect(frames.first().locator('img[src*="search-zh"]')).toBeVisible();
});
