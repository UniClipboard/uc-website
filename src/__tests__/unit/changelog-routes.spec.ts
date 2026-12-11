/**
 * @jest-environment node
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { config as middlewareConfig } from "@/middleware";

describe("changelog routes, middleware, and 12-locale invariants (F16-F17)", () => {
  it("[F17] middleware matcher covers dotted /changelog/:version, /changelog/android/:version, and /changelog/ios/:version across all locales", () => {
    expect(middlewareConfig.matcher).toContain("/changelog/:version");
    expect(middlewareConfig.matcher).toContain(
      "/:locale(zh|ru|es|fr|de|pt-BR|ja|ko|ar|hi|zh-TW)/changelog/:version",
    );
    expect(middlewareConfig.matcher).toContain("/changelog/android/:version");
    expect(middlewareConfig.matcher).toContain(
      "/:locale(zh|ru|es|fr|de|pt-BR|ja|ko|ar|hi|zh-TW)/changelog/android/:version",
    );
    expect(middlewareConfig.matcher).toContain("/changelog/ios/:version");
    expect(middlewareConfig.matcher).toContain(
      "/:locale(zh|ru|es|fr|de|pt-BR|ja|ko|ar|hi|zh-TW)/changelog/ios/:version",
    );
  });

  it("[F17] agent-markdown route allows on-demand ISR for cron-synced releases without dynamicParams=false", () => {
    const routeSource = readFileSync(
      join(process.cwd(), "src/app/agent-markdown/[[...path]]/route.ts"),
      "utf8",
    );
    expect(routeSource).not.toMatch(/dynamicParams\s*=\s*false/);
  });

  it("[F16][F17] public desktop, android, & ios changelog pages are static/ISR without force-dynamic or dynamic request APIs", () => {
    const pages = [
      "src/app/[locale]/changelog/page.tsx",
      "src/app/[locale]/changelog/[version]/page.tsx",
      "src/app/[locale]/changelog/android/page.tsx",
      "src/app/[locale]/changelog/android/[version]/page.tsx",
      "src/app/[locale]/changelog/ios/page.tsx",
      "src/app/[locale]/changelog/ios/[version]/page.tsx",
    ];
    for (const rel of pages) {
      const full = join(process.cwd(), rel);
      expect(existsSync(full)).toBe(true);
      const source = readFileSync(full, "utf8");
      expect(source).toMatch(/export\s+const\s+revalidate\s*=\s*\d+/);
      expect(source).not.toMatch(/force-dynamic/);
      expect(source).not.toMatch(/\b(headers|cookies)\s*\(/);
      expect(source).not.toMatch(/\bsearchParams\b/);
    }
  });

  it("[F16] all 12 locale message files contain complete changelogHub keys including iOS with Unic brand", () => {
    const messagesDir = join(process.cwd(), "messages");
    const files = readdirSync(messagesDir)
      .filter((f) => f.endsWith(".json"))
      .sort();
    expect(files).toHaveLength(12);
    const en = JSON.parse(readFileSync(join(messagesDir, "en.json"), "utf8"));
    const enKeys = Object.keys(en.changelogHub).sort();
    expect(enKeys).toContain("productDesktop");
    expect(enKeys).toContain("productAndroid");
    expect(enKeys).toContain("productIos");
    expect(enKeys).toContain("androidSeoTitle");
    expect(enKeys).toContain("iosSeoTitle");
    expect(enKeys).toContain("iosEmptyState");
    for (const file of files) {
      const msg = JSON.parse(readFileSync(join(messagesDir, file), "utf8"));
      expect(Object.keys(msg.changelogHub).sort()).toEqual(enKeys);
      for (const iosKey of [
        "detailSeoTitle",
        "androidDetailSeoTitle",
        "iosSeoTitle",
        "iosSeoDescription",
        "iosSeoKeywords",
        "iosOgAlt",
        "iosDetailSeoTitle",
        "iosDetailSeoDescription",
      ]) {
        expect(msg.changelogHub[iosKey]).not.toMatch(/UniClipboard/i);
      }
    }
  });

  it("[F16] iOS markdown and llms-full responses include Unic brand and real App Store URL", () => {
    const mdRoute = readFileSync(
      join(process.cwd(), "src/app/agent-markdown/[[...path]]/route.ts"),
      "utf8",
    );
    expect(mdRoute).toContain("Unic iOS release notes");
    expect(mdRoute).toContain("IOS_APP_STORE_URL");
    const llmsFull = readFileSync(
      join(process.cwd(), "src/app/llms-full.txt/route.ts"),
      "utf8",
    );
    expect(llmsFull).toContain("# Unic iOS Changelog");
    expect(llmsFull).toContain("IOS_APP_STORE_URL");
  });
});
