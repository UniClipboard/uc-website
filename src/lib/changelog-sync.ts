import "server-only";

import { and, eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";

import { db } from "@/db/client";
import { type ReleaseProduct, releases } from "@/db/schema";

import {
  parseAndroidStableJson,
  type ParsedRelease,
  parseIosStableJson,
  parseStableJson,
} from "./changelog-parser";
import {
  androidFeedSchema,
  desktopFeedSchema,
  getAndroidStableFeedUrl,
  getDesktopStableFeedUrl,
  getIosStableFeedUrl,
  iosFeedSchema,
  RELEASES_CACHE_TAG,
} from "./release-feed/flarerelease-downloads";

export { RELEASES_CACHE_TAG };

const desktopStableFeedSchema = desktopFeedSchema.extend({
  channel: z.literal("stable"),
});
const androidStableFeedSchema = androidFeedSchema.extend({
  channel: z.literal("stable"),
});
const iosStableFeedSchema = iosFeedSchema.extend({
  channel: z.literal("stable"),
});

export type ProductSyncResult =
  | { status: "inserted"; version: string }
  | { status: "updated"; version: string }
  | { status: "unchanged"; version: string }
  | { status: "not_published"; reason: string }
  | { status: "skipped"; reason: string };

export type SyncResult =
  | {
      status: "inserted" | "updated" | "unchanged";
      version: string;
      desktop: ProductSyncResult;
      android: ProductSyncResult;
      ios: ProductSyncResult;
    }
  | {
      status: "skipped";
      reason: string;
      desktop: ProductSyncResult;
      android: ProductSyncResult;
      ios: ProductSyncResult;
    };

class FeedNotFoundError extends Error {
  constructor(label: string) {
    super(`FlareRelease ${label} stable feed HTTP 404`);
  }
}

async function fetchStableJson(
  url: string,
  label: string,
  signal?: AbortSignal,
): Promise<unknown> {
  const timeout = AbortSignal.timeout(5000);
  const res = await fetch(url, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    cache: "no-store",
    headers: { accept: "application/json" },
  });
  if (res.status === 404) {
    throw new FeedNotFoundError(label);
  }
  if (!res.ok) {
    throw new Error(`FlareRelease ${label} stable feed HTTP ${res.status}`);
  }
  return res.json();
}

function upsertRelease(
  product: ReleaseProduct,
  parsed: ParsedRelease,
  feed: Record<string, unknown>,
): ProductSyncResult {
  const fullPayload = {
    product,
    version: parsed.version,
    pubDate: parsed.pubDate,
    notesEn: parsed.notesEn,
    notesZh: parsed.notesZh || parsed.notesEn,
    platforms: parsed.platforms,
    rawPayload: { ...feed, ...parsed.raw },
  };

  return db.transaction(
    (tx): ProductSyncResult => {
      const row = tx
        .select()
        .from(releases)
        .where(
          and(
            eq(releases.product, product),
            eq(releases.version, parsed.version),
          ),
        )
        .get();

      if (!row) {
        tx.insert(releases).values(fullPayload).run();
        return { status: "inserted", version: parsed.version };
      }

      const metadata = {
        pubDate: fullPayload.pubDate,
        platforms: fullPayload.platforms,
        rawPayload: fullPayload.rawPayload,
      };
      const notesUnchanged =
        row.manualOverride ||
        (row.notesEn === fullPayload.notesEn &&
          row.notesZh === fullPayload.notesZh);
      const metadataUnchanged =
        row.pubDate.getTime() === metadata.pubDate.getTime() &&
        JSON.stringify(row.platforms) === JSON.stringify(metadata.platforms) &&
        JSON.stringify(row.rawPayload) === JSON.stringify(metadata.rawPayload);
      if (notesUnchanged && metadataUnchanged) {
        return { status: "unchanged", version: parsed.version };
      }

      const writable = row.manualOverride ? metadata : fullPayload;
      tx.update(releases)
        .set({ ...writable, updatedAt: new Date() })
        .where(eq(releases.id, row.id))
        .run();
      return { status: "updated", version: parsed.version };
    },
    { behavior: "immediate" },
  );
}

async function syncProductRelease(
  product: ReleaseProduct,
  url: string,
  schema: z.ZodType<Record<string, unknown>>,
  parser: (input: unknown) => ParsedRelease,
  signal?: AbortSignal,
  allowNotFound = false,
): Promise<ProductSyncResult> {
  try {
    const raw = await fetchStableJson(url, product, signal);
    const feed = schema.parse(raw);
    const parsed = parser(raw);
    return upsertRelease(product, parsed, feed);
  } catch (error) {
    if (allowNotFound && error instanceof FeedNotFoundError) {
      return {
        status: "not_published",
        reason: `No ${product} stable release published yet (HTTP 404)`,
      };
    }
    const reason =
      error instanceof Error
        ? error.message
        : `FlareRelease ${product} sync failed`;
    return { status: "skipped", reason };
  }
}

export async function syncLatestRelease(
  signal?: AbortSignal,
): Promise<SyncResult> {
  const [desktop, android, ios] = await Promise.all([
    syncProductRelease(
      "desktop",
      getDesktopStableFeedUrl(),
      desktopStableFeedSchema as unknown as z.ZodType<Record<string, unknown>>,
      parseStableJson,
      signal,
    ),
    syncProductRelease(
      "android",
      getAndroidStableFeedUrl(),
      androidStableFeedSchema as unknown as z.ZodType<Record<string, unknown>>,
      parseAndroidStableJson,
      signal,
    ),
    syncProductRelease(
      "ios",
      getIosStableFeedUrl(),
      iosStableFeedSchema as unknown as z.ZodType<Record<string, unknown>>,
      parseIosStableJson,
      signal,
      true,
    ),
  ]);

  if (
    desktop.status === "inserted" ||
    desktop.status === "updated" ||
    android.status === "inserted" ||
    android.status === "updated" ||
    ios.status === "inserted" ||
    ios.status === "updated"
  ) {
    revalidateTag(RELEASES_CACHE_TAG);
    revalidatePath("/llms.txt");
    revalidatePath("/llms-full.txt");
    revalidatePath("/sitemap.xml");
  }

  const failures = [
    ...(desktop.status === "skipped" ? [`desktop: ${desktop.reason}`] : []),
    ...(android.status === "skipped" ? [`android: ${android.reason}`] : []),
    ...(ios.status === "skipped" ? [`ios: ${ios.reason}`] : []),
  ];
  if (failures.length > 0) {
    return {
      status: "skipped",
      reason: failures.join("; "),
      desktop,
      android,
      ios,
    };
  }

  const statuses = [desktop.status, android.status, ios.status];
  const status = statuses.includes("inserted")
    ? "inserted"
    : statuses.includes("updated")
      ? "updated"
      : "unchanged";
  const version =
    desktop.status !== "skipped" && desktop.status !== "not_published"
      ? desktop.version
      : android.status !== "skipped" && android.status !== "not_published"
        ? android.version
        : ios.status !== "skipped" && ios.status !== "not_published"
          ? ios.version
          : "";
  return {
    status,
    version,
    desktop,
    android,
    ios,
  };
}
