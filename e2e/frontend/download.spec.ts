import { expect, test } from "@playwright/test";

test.skip(process.env.FRONTEND_SITE === "transfer", "Marketing site only");
test.use({ contextOptions: { reducedMotion: "reduce" } });

test("Brazilian Portuguese stays selected from the homepage through installation help", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByTestId("language-trigger").click();
  await page.getByRole("option", { name: /Português \(Brasil\)/ }).click();
  await expect(page).toHaveURL("/pt-BR");
  await expect(page.getByTestId("language-trigger")).toHaveText(
    "Português (Brasil)",
  );
  await expect(page.locator("main h1")).toHaveText(
    "Copie uma vez. Cole onde quiser.",
  );
  await expect(page.locator("footer")).toContainText("Plugins em Lua");
  await page
    .getByRole("navigation", { name: "Outras plataformas" })
    .getByRole("link", { name: "Windows" })
    .click();
  await expect(page).toHaveURL("/pt-BR/download#platform-win");
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.locator("main h1")).toHaveText("Baixar o Unic");
  await expect(
    page
      .getByRole("tabpanel")
      .getByRole("link", { name: /Baixar para Windows/ }),
  ).toHaveAttribute("href", /-windows-amd64\.setup\.exe$/);
  await expect(page.locator("#older")).toContainText("Ver no GitHub");
  await page.getByText("Ajuda com a instalação", { exact: true }).click();
  await page.getByText(/Windows SmartScreen/).click();
  await expect(
    page.getByText(/Propriedades → Assinaturas Digitais/),
  ).toBeVisible();
});

test("an explicit Windows link overrides detection and copies the selected command", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "platform", { value: "iPhone" });
    let copied = "";
    Object.defineProperty(navigator, "clipboard", {
      value: {
        async writeText(text: string) {
          copied = text;
        },
        async readText() {
          return copied;
        },
      },
    });
  });
  await page.goto("/zh/download#platform-win");
  const panel = page.getByRole("tabpanel");
  await expect(panel).toHaveId("platform-win");
  await expect(panel.locator("code:visible")).toContainText(
    "winget install UniClipboard.UniClipboard",
  );
  await panel.getByRole("button", { name: "Scoop" }).click();
  await expect(panel).toContainText("scoop install uniclipboard");
  await panel.getByRole("button", { name: "Chocolatey" }).click();
  await panel.getByRole("button", { name: "复制命令" }).click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe("choco install uniclipboard");
});

test("platform tabs support keyboard navigation and Linux package sources", async ({
  page,
}) => {
  await page.goto("/download#platform-win");
  const win = page.locator("#platform-tab-win");
  await expect(win).toHaveAttribute("aria-selected", "true");
  await win.press("ArrowRight");
  await expect(page).toHaveURL(/#platform-linux$/);
  await expect(page.locator("#platform-tab-linux")).toBeFocused();
  const panel = page.getByRole("tabpanel");
  await expect(panel).toHaveId("platform-linux");
  for (const [name, command] of [
    ["Snap", "snap install uniclipboard"],
    ["AUR", "uniclipboard-official-bin"],
    ["COPR", "mkdir700/uniclipboard"],
    ["Nix", "nix profile install github:UniClipboard/UniClipboard"],
  ]) {
    await panel.getByRole("button", { name }).click();
    await expect(
      panel.locator("code").filter({ hasText: command }),
    ).toBeVisible();
  }
});

test("desktop and CLI installers stay distinct and the CLI includes setup", async ({
  page,
}) => {
  await page.goto("/download#platform-mac");
  const panel = page.getByRole("tabpanel");
  await expect(panel).toContainText("brew install --cask uniclipboard");
  await page.locator("#platform-tab-cli").click();
  await expect(panel).toHaveId("platform-cli");
  await expect(panel).toContainText("npm install -g @uniclipboard/cli");
  await expect(panel).toContainText("unic init");
  await panel.getByRole("button", { name: "Homebrew" }).click();
  await expect(panel).toContainText(
    /brew install --formula uniclipboard\/tap\/uniclipboard/i,
  );
  await panel.getByRole("button", { name: "Nix" }).click();
  await expect(panel).toContainText("github:UniClipboard/UniClipboard#unic");
});

test("failed clipboard access leaves the selected command ready for manual copying", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.reject(new Error("Denied")) },
    });
  });
  await page.goto("/download#platform-win");
  const panel = page.getByRole("tabpanel");
  await panel.getByRole("button", { name: "Scoop" }).click();
  await panel.getByRole("button", { name: "Copy command" }).click();
  await expect(panel.getByRole("status")).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => window.getSelection()?.toString()))
    .toBe("scoop bucket add extras\nscoop install uniclipboard");
});

test("a link to system requirements opens the help section on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/zh/download#system-requirements");
  await expect(page.locator("#system-requirements")).toBeInViewport();
  const requirements = page.getByRole("table");
  await expect(requirements).toBeVisible();
  const table = await requirements.boundingBox();
  expect(table?.width).toBeLessThanOrEqual(375);
});

test("mobile detection opens iOS and RTL commands stay readable on narrow screens", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "platform", { value: "iPhone" });
  });
  await page.goto("/ar/download");
  const panel = page.getByRole("tabpanel");
  await expect(panel).toHaveId("platform-ios");
  const store = panel.locator('a[href^="https://apps.apple.com/"]');
  await expect(store).toBeInViewport();
  await expect(
    panel.locator('a[href^="https://testflight.apple.com/"]'),
  ).toBeVisible();
  await page.locator("#platform-tab-android").click();
  await expect(panel).toHaveId("platform-android");
  await expect(store).toHaveCount(0);
  await page.locator("#platform-tab-linux").click();
  await panel.getByRole("button", { name: "COPR" }).click();
  const command = panel
    .locator("code")
    .filter({ hasText: "mkdir700/uniclipboard" });
  await expect(command).toHaveCSS("direction", "ltr");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(1);
});

for (const viewport of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  test(`reduced-motion installer stays in place across platforms and commands at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/zh/download#platform-win");
    const switcher = page.locator("main [data-ready]");
    const panel = page.getByRole("tabpanel");
    const help = page.locator("main summary").filter({ hasText: "安装帮助" });
    await expect(switcher).toBeVisible();
    await expect(help).toBeVisible();
    await page.evaluate(() => document.fonts.ready);

    const measure = () =>
      help.evaluate((summary) => {
        const tabs = document.querySelector("main [data-ready]")!;
        const card = tabs.querySelector(
          '[role="tabpanel"][data-active] > div',
        )!;
        const [left, right] = card.children;
        const isCli = card.parentElement!.id === "platform-cli";
        // The first link is the installer, the App Store or the release fallback.
        const download = left.querySelector("a");
        // Measure document coordinates even when a mobile click scrolls the page.
        const documentTop = (element: Element) =>
          element.getBoundingClientRect().top + scrollY;
        return {
          cardTop: documentTop(card),
          cardHeight: card.getBoundingClientRect().height,
          helpTop: documentTop(summary),
          leftHeadingTop: documentTop(left.querySelector("h2")!),
          rightHeadingTop: documentTop(right.querySelector("h2")!),
          descriptionTop: isCli ? null : documentTop(left.querySelector("p")!),
          downloadTop: download ? documentTop(download) : null,
          animations: tabs.getAnimations({ subtree: true }).length,
        };
      });
    const samples = new Map<string, number[]>();
    const checkLayout = async (step: string) => {
      const { animations, ...layout } = await measure();
      expect(animations, step).toBe(0);
      for (const [key, value] of Object.entries(layout)) {
        if (value === null) continue;
        const values = samples.get(key) ?? [];
        values.push(value);
        samples.set(key, values);
        expect(
          Math.max(...values) - Math.min(...values),
          `${step}: ${key}`,
        ).toBeLessThanOrEqual(1);
      }
    };
    await checkLayout("initial");

    for (const [os, managers] of Object.entries({
      win: ["Scoop", "Chocolatey", "WinGet"],
      mac: [],
      linux: ["AUR", "COPR", "Nix", "Snap"],
      android: [],
      ios: [],
      cli: ["Homebrew", "Nix", "npm"],
    })) {
      await page.locator(`#platform-tab-${os}`).click();
      await expect(panel).toHaveId(`platform-${os}`);
      await checkLayout(os);
      if (os === "android") {
        await expect(panel).toContainText("Fire TV Stick 4K Max");
        await expect(panel).toContainText("Chromebook");
      }
      for (const name of managers) {
        const button = panel.getByRole("button", { name });
        await button.click();
        await expect(button).toHaveAttribute("aria-pressed", "true");
        await checkLayout(`${os} / ${name}`);
      }
    }
  });
}
