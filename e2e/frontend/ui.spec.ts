import { appendFileSync } from "node:fs";

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import baseline from "./axe-baseline.json";

test.use({ screenshot: "on" });

const transfer = process.env.FRONTEND_SITE === "transfer";
const homepages = ["/", "/zh", "/ar"];
const paths = transfer
  ? ["/", "/send", "/receive", "/zh", "/ar/receive"]
  : [
      ...homepages,
      "/download",
      "/sponsor",
      "/blog",
      "/blog/language-fixture",
      "/compare",
      "/compare/maccy",
      "/use-cases",
      "/use-cases/mac-to-windows-clipboard",
      "/changelog",
      "/changelog/9.8.7",
      "/privacy",
      "/terms",
      "/try",
    ];
const profiles = {
  mobile: { width: 375, height: 812, colorScheme: "light" },
  desktop: { width: 1366, height: 900, colorScheme: "dark" },
} as const;

for (const [name, { width, height, colorScheme }] of Object.entries(profiles)) {
  test.describe(name, () => {
    test.use({
      viewport: { width, height },
      isMobile: name === "mobile",
      hasTouch: name === "mobile",
      colorScheme,
      contextOptions: { reducedMotion: "reduce" },
    });

    for (const path of paths) {
      test(path, async ({ page, baseURL }, testInfo) => {
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        page.on("console", (message) => {
          if (message.type() === "error") errors.push(message.text());
        });
        page.on("response", (response) => {
          if (
            response.url().startsWith(`${baseURL}/`) &&
            response.status() >= 400
          )
            errors.push(`${response.status()} ${response.url()}`);
        });
        await page.goto(path);
        await expect(page).toHaveURL(path);
        await expect(page.locator("html")).toHaveClass(
          new RegExp(`\\b${colorScheme}\\b`),
        );
        const heading = page.locator("main h1");
        await expect(heading).toBeInViewport();
        await page.waitForLoadState("networkidle");
        const metrics = await page.evaluate(() => {
          const resources = [
            ...performance.getEntriesByType("navigation"),
            ...performance.getEntriesByType("resource"),
          ] as PerformanceResourceTiming[];
          const total = resources.reduce(
            (sum, resource) => sum + resource.encodedBodySize,
            0,
          );
          const scripts = resources
            .filter((resource) =>
              new URL(resource.name).pathname.endsWith(".js"),
            )
            .reduce((sum, resource) => sum + resource.encodedBodySize, 0);
          return {
            total: Math.ceil(total / 1000),
            scripts: Math.ceil(scripts / 1000),
            overflow:
              document.documentElement.scrollWidth -
              document.documentElement.clientWidth,
            deferred: resources
              .filter(({ name }) => /\/tailcat\/|\.mp4(?:$|\?)/.test(name))
              .map(({ name }) => name),
          };
        });
        const limits = transfer
          ? { total: 250, scripts: 175 }
          : homepages.includes(path)
            ? { total: 450, scripts: 285 }
            : { total: 350, scripts: 255 };
        expect
          .soft(metrics.overflow, "horizontal overflow in px")
          .toBeLessThanOrEqual(1);
        expect
          .soft(metrics.deferred, "media downloaded before interaction")
          .toEqual([]);
        expect.soft(metrics.scripts).toBeGreaterThan(0);
        expect
          .soft(metrics.scripts, "JS in kB")
          .toBeLessThanOrEqual(limits.scripts);
        expect
          .soft(metrics.total, "total transfer in kB")
          .toBeLessThanOrEqual(limits.total);

        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        await testInfo.attach("audit.json", {
          body: JSON.stringify({ metrics, limits, violations }, null, 2),
          contentType: "application/json",
        });
        const known: Record<string, Record<string, number>> = baseline;
        const allowed = transfer ? {} : (known[`${name} ${path}`] ?? {});
        const findings: string[] = [];
        for (const issue of violations) {
          if (issue.impact !== "serious" && issue.impact !== "critical")
            continue;
          const limit =
            issue.impact === "critical" ? 0 : (allowed[issue.id] ?? 0);
          findings.push(`${issue.id} ${issue.nodes.length}/${limit}`);
          expect
            .soft(issue.nodes.length, `${issue.id} — ${issue.helpUrl}`)
            .toBeLessThanOrEqual(limit);
        }
        if (process.env.GITHUB_STEP_SUMMARY)
          appendFileSync(
            process.env.GITHUB_STEP_SUMMARY,
            `| \`${path}\` | ${name} | ${metrics.total} / ${limits.total} | ${metrics.scripts} / ${limits.scripts} | ${findings.join(", ") || "None"} |\n`,
          );
        expect(errors).toEqual([]);
      });
    }
  });
}

test("open and close navigation with the keyboard", async ({ page }) => {
  await page.goto("/");
  const trigger = page.locator(
    transfer ? ".transfer-lang-trigger" : 'nav button[aria-haspopup="menu"]',
  );
  await trigger.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  if (transfer) await expect(page.getByRole("searchbox")).toBeFocused();
  else await expect(page.getByRole("menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toBeFocused();
});
