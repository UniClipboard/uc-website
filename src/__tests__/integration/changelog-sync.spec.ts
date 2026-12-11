/**
 * @jest-environment node
 */
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";

const revalidateTagMock = jest.fn();
const revalidatePathMock = jest.fn();
jest.mock("next/cache", () => ({
  revalidateTag: (...args: unknown[]) => revalidateTagMock(...args),
  revalidatePath: (...args: unknown[]) => revalidatePathMock(...args),
  unstable_cache: (fn: (...args: unknown[]) => unknown) => fn,
}));
jest.mock("server-only", () => ({}));

describe("changelog multi-product sync & migration (F13-F16)", () => {
  let tempDir: string;
  let dbPath: string;
  let originalSqlitePath: string | undefined;
  let originalFeedOrigin: string | undefined;

  beforeEach(() => {
    jest.resetModules();
    revalidateTagMock.mockClear();
    revalidatePathMock.mockClear();
    tempDir = mkdtempSync(join(tmpdir(), "uc-sync-test-"));
    dbPath = join(tempDir, "test.sqlite");
    originalSqlitePath = process.env.SQLITE_PATH;
    originalFeedOrigin = process.env.FLARERELEASE_FEED_ORIGIN;
    process.env.SQLITE_PATH = dbPath;
    (globalThis as unknown as { sqliteClient?: unknown }).sqliteClient =
      undefined;
  });

  afterEach(() => {
    const g = globalThis as unknown as {
      sqliteClient?: { close: () => void };
    };
    g.sqliteClient?.close();
    g.sqliteClient = undefined;
    if (originalSqlitePath === undefined) delete process.env.SQLITE_PATH;
    else process.env.SQLITE_PATH = originalSqlitePath;
    if (originalFeedOrigin === undefined)
      delete process.env.FLARERELEASE_FEED_ORIGIN;
    else process.env.FLARERELEASE_FEED_ORIGIN = originalFeedOrigin;
    rmSync(tempDir, { recursive: true, force: true });
    jest.restoreAllMocks();
  });

  it("[F13] migrates historical 0000 database preserving desktop rows & manual_override and allows same version across desktop and android", async () => {
    // Seed an initial 0000_modern_morph database using Drizzle migrator (matching production)
    const oldMigrationsDir = join(tempDir, "old-migrations");
    mkdirSync(join(oldMigrationsDir, "meta"), { recursive: true });
    copyFileSync(
      join(process.cwd(), "drizzle/sqlite/0000_modern_morph.sql"),
      join(oldMigrationsDir, "0000_modern_morph.sql"),
    );
    const fullJournal = JSON.parse(
      readFileSync(
        join(process.cwd(), "drizzle/sqlite/meta/_journal.json"),
        "utf8",
      ),
    ) as { version: string; dialect: string; entries: Array<{ idx: number }> };
    writeFileSync(
      join(oldMigrationsDir, "meta/_journal.json"),
      JSON.stringify({
        ...fullJournal,
        entries: fullJournal.entries.filter((e) => e.idx === 0),
      }),
    );

    const { openSqlite } = await import("@/db/connection");
    const initClient = openSqlite(dbPath, true);
    migrate(drizzle(initClient), { migrationsFolder: oldMigrationsDir });
    initClient
      .prepare(
        `INSERT INTO releases (id, version, pub_date, notes_en, notes_zh, platforms, raw_payload, manual_override, created_at, updated_at)
         VALUES ('legacy-1', '3.0.0', 1765353600000, 'Old desktop EN', '旧桌面 ZH', '{}', '{}', 1, 1765353600000, 1765353600000)`,
      )
      .run();
    initClient.close();

    // Run incremental Drizzle migrations (0000 already recorded, 0001+ runs now)
    const client = openSqlite(dbPath, true);
    migrate(drizzle(client), { migrationsFolder: "./drizzle/sqlite" });
    client.close();

    const { db } = await import("@/db/client");
    const { releases } = await import("@/db/schema");

    const rows = await db.select().from(releases);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      id: "legacy-1",
      product: "desktop",
      version: "3.0.0",
      manualOverride: true,
      notesEn: "Old desktop EN",
    });

    // Inserting android 3.0.0 alongside desktop 3.0.0 must succeed
    await db
      .insert(releases)
      .values({
        product: "android",
        version: "3.0.0",
        pubDate: new Date("2026-12-10T08:00:00Z"),
        notesEn: "Android 3.0.0 EN",
        notesZh: "安卓 3.0.0 ZH",
        platforms: {},
        rawPayload: {},
      })
      .run();

    // Inserting ios 3.0.0 alongside desktop and android 3.0.0 must succeed
    await db
      .insert(releases)
      .values({
        product: "ios",
        version: "3.0.0",
        pubDate: new Date("2026-12-10T08:00:00Z"),
        notesEn: "iOS 3.0.0 EN",
        notesZh: "iOS 3.0.0 ZH",
        platforms: {},
        rawPayload: {},
      })
      .run();

    const all = await db.select().from(releases);
    expect(all).toHaveLength(3);

    // DB CHECK must reject unsupported product values
    expect(() =>
      db
        .insert(releases)
        .values({
          product: "cli" as "desktop",
          version: "3.0.0",
          pubDate: new Date("2026-12-10T08:00:00Z"),
          notesEn: "CLI",
          notesZh: "CLI",
          platforms: {},
          rawPayload: {},
        })
        .run(),
    ).toThrow();
  });

  it("[F14][F15][F16] syncs desktop & android, respects manualOverride, and isolates partial feed failure", async () => {
    const { openSqlite } = await import("@/db/connection");
    const client = openSqlite(dbPath, true);
    migrate(drizzle(client), { migrationsFolder: "./drizzle/sqlite" });
    client.close();

    const { db } = await import("@/db/client");
    const { releases } = await import("@/db/schema");
    const { syncLatestRelease } = await import("@/lib/changelog-sync");

    const desktopFeed = {
      product: "desktop",
      channel: "stable",
      version: "2.4.0",
      buildNumber: "6",
      pub_date: "2026-12-10T08:00:00Z",
      notes: "Single build EN\n\n<!-- zh -->\n\n单构建 ZH",
      changelog: {
        en: "## v2.4.0\n\n### Features\n\n- Desktop aggregated EN",
        zh: "## v2.4.0\n\n### 新功能\n\n- 桌面端汇总 ZH",
      },
      platforms: {
        "darwin-aarch64": {
          url: "https://release.uniclipboard.app/artifacts/desktop/2.4.0/build.6/app.tar.gz",
          signature: "sig",
        },
      },
    };
    const androidFeed = {
      product: "android",
      channel: "stable",
      version: "3.5.0",
      buildNumber: "238",
      pub_date: "2026-12-10T09:00:00Z",
      notes: { en: "Single android", zh: "单安卓" },
      changelog: {
        en: "## v3.5.0\n\n### Features\n\n- Android aggregated EN",
        zh: "## v3.5.0\n\n### 新功能\n\n- 安卓汇总 ZH",
      },
      artifacts: [
        {
          architecture: "arm64-v8a",
          format: "apk",
          filename: "uniclipboard-3.5.0.apk",
          downloadUrl:
            "https://release.uniclipboard.app/artifacts/android/3.5.0/build.238/uniclipboard-3.5.0.apk",
        },
      ],
    };

    jest.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith("/v1/desktop/stable.json")) {
        return new Response(JSON.stringify(desktopFeed), { status: 200 });
      }
      if (url.endsWith("/v1/android/stable.json")) {
        return new Response(JSON.stringify(androidFeed), { status: 200 });
      }
      if (url.endsWith("/v1/ios/stable.json")) {
        return new Response(JSON.stringify({ error: "Build not found" }), {
          status: 404,
        });
      }
      throw new Error(`Unexpected fetch URL: ${url}`);
    });

    const first = await syncLatestRelease();
    expect(first.status).toBe("inserted");
    expect(first.ios.status).toBe("not_published");
    expect(revalidateTagMock).toHaveBeenCalled();
    expect(revalidatePathMock).toHaveBeenCalledWith("/llms-full.txt");
    expect(revalidatePathMock).toHaveBeenCalledWith("/llms.txt");
    expect(revalidatePathMock).toHaveBeenCalledWith("/sitemap.xml");

    // Mark desktop 2.4.0 as manualOverride = true with custom notes
    await db
      .update(releases)
      .set({
        manualOverride: true,
        notesEn: "Custom manual EN",
        notesZh: "自定义中文",
      })
      .where(eq(releases.version, "2.4.0"))
      .run();

    // Re-sync with updated desktop changelog, failing android feed (500), and valid ios feed (200)
    const iosFeed = {
      product: "ios",
      channel: "stable",
      version: "3.5.0",
      buildNumber: "238",
      identity: "3.5.0-build.238",
      testflightBuildId: "asc-build-238",
      expired: false,
      storeState: "registered",
      publicAvailability: "unverified",
      pub_date: "2026-12-10T08:00:00.000Z",
      changelog: {
        en: "## v3.5.0\n\n### Features\n\n- iOS aggregated EN (#2792, v3.4.0 build 234)",
        zh: "## v3.5.0\n\n### 新功能\n\n- iOS 汇总 ZH (#2792, v3.4.0 build 234)",
      },
    };
    desktopFeed.changelog.en =
      "## v2.4.0\n\n### Features\n\n- Changed upstream";
    revalidateTagMock.mockClear();
    revalidatePathMock.mockClear();
    jest.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith("/v1/desktop/stable.json")) {
        return new Response(JSON.stringify(desktopFeed), { status: 200 });
      }
      if (url.endsWith("/v1/android/stable.json")) {
        return new Response("upstream error", { status: 500 });
      }
      if (url.endsWith("/v1/ios/stable.json")) {
        return new Response(JSON.stringify(iosFeed), { status: 200 });
      }
      throw new Error(`Unexpected fetch: ${url}`);
    });

    const partial = await syncLatestRelease();
    expect(partial.status).toBe("skipped");
    expect(partial.ios).toEqual({ status: "inserted", version: "3.5.0" });
    // Desktop metadata refreshed (rawPayload updated) while manual notes stayed protected, and cache invalidated
    const desktopRow = (
      await db.select().from(releases).where(eq(releases.version, "2.4.0"))
    )[0];
    expect(desktopRow?.notesEn).toBe("Custom manual EN");
    expect(desktopRow?.notesZh).toBe("自定义中文");
    expect(revalidateTagMock).toHaveBeenCalled();
    expect(revalidatePathMock).toHaveBeenCalledWith("/llms-full.txt");
    expect(revalidatePathMock).toHaveBeenCalledWith("/llms.txt");
    expect(revalidatePathMock).toHaveBeenCalledWith("/sitemap.xml");

    // iOS feed missing changelog must fail closed without inserting a blank version
    jest.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith("/v1/desktop/stable.json")) {
        return new Response(JSON.stringify(desktopFeed), { status: 200 });
      }
      if (url.endsWith("/v1/android/stable.json")) {
        return new Response(JSON.stringify(androidFeed), { status: 200 });
      }
      if (url.endsWith("/v1/ios/stable.json")) {
        const noChangelog = { ...iosFeed } as Record<string, unknown>;
        delete noChangelog.changelog;
        return new Response(JSON.stringify(noChangelog), { status: 200 });
      }
      throw new Error(`Unexpected fetch: ${url}`);
    });
    const missingIosChangelog = await syncLatestRelease();
    expect(missingIosChangelog.status).toBe("skipped");
    expect(missingIosChangelog.ios.status).toBe("skipped");
  });
});
