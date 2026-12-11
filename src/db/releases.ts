import { and, desc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";

import { RELEASES_CACHE_TAG } from "@/lib/changelog-sync";

import { db } from "./client";
import { type ReleaseProduct, releases } from "./schema";

export type ReleaseRecord = {
  id: string;
  product: ReleaseProduct;
  version: string;
  buildNumber: string | null;
  pubDate: Date;
  notesEn: string;
  notesZh: string;
  platforms: Record<string, { url: string; signature?: string }>;
  manualOverride: boolean;
  createdAt: Date;
  updatedAt: Date;
};

const PLATFORM_LABEL: Record<string, string> = {
  "darwin-aarch64": "macOS (Apple Silicon)",
  "darwin-x86_64": "macOS (Intel)",
  "darwin-arm64": "macOS (Apple Silicon)",
  "darwin-amd64": "macOS (Intel)",
  "windows-x86_64": "Windows",
  "windows-amd64": "Windows (x64)",
  "windows-arm64": "Windows (ARM64)",
  "linux-x86_64": "Linux (AppImage)",
  "linux-amd64": "Linux (x64)",
  "linux-arm64": "Linux (ARM64)",
  "android-arm64-v8a": "Android (ARM64)",
  "android-armeabi-v7a": "Android (ARMv7)",
  "android-x86_64": "Android (x86_64)",
  "android-universal": "Android (Universal)",
  "ios-appstore": "App Store",
};

export function platformLabel(key: string): string {
  return PLATFORM_LABEL[key] ?? key;
}

const platformsAsRecord = (
  value: unknown,
): Record<string, { url: string; signature?: string }> => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, { url: string; signature?: string }>;
  }
  return {};
};

// `unstable_cache` JSON-serializes the value, which collapses Date instances
// to ISO strings. The fetch* helpers return that "wire" shape; the public
// helpers below re-hydrate dates so callers always see Date objects.
type ReleaseRecordWire = Omit<
  ReleaseRecord,
  "pubDate" | "createdAt" | "updatedAt"
> & {
  pubDate: string;
  createdAt: string;
  updatedAt: string;
};

const toWire = (row: typeof releases.$inferSelect): ReleaseRecordWire => ({
  id: row.id,
  product: row.product,
  version: row.version,
  buildNumber:
    (row.rawPayload as { buildNumber?: string } | null)?.buildNumber ?? null,
  pubDate: row.pubDate.toISOString(),
  notesEn: row.notesEn,
  notesZh: row.notesZh,
  platforms: platformsAsRecord(row.platforms),
  manualOverride: row.manualOverride,
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
});

const hydrate = (wire: ReleaseRecordWire): ReleaseRecord => ({
  ...wire,
  pubDate: new Date(wire.pubDate),
  createdAt: new Date(wire.createdAt),
  updatedAt: new Date(wire.updatedAt),
});

const fetchAllReleasesCached = (product: ReleaseProduct) =>
  unstable_cache(
    async (): Promise<ReleaseRecordWire[]> => {
      const rows = await db
        .select()
        .from(releases)
        .where(eq(releases.product, product))
        .orderBy(desc(releases.pubDate));
      return rows.map(toWire);
    },
    ["releases-all-v3", product],
    { tags: [RELEASES_CACHE_TAG] },
  )();

const fetchReleaseByVersionCached = (
  version: string,
  product: ReleaseProduct,
) =>
  unstable_cache(
    async (): Promise<ReleaseRecordWire | null> => {
      const rows = await db
        .select()
        .from(releases)
        .where(
          and(eq(releases.product, product), eq(releases.version, version)),
        )
        .limit(1);
      const row = rows[0];
      return row ? toWire(row) : null;
    },
    ["release-by-version-v3", product, version],
    { tags: [RELEASES_CACHE_TAG] },
  )();

export const getAllReleases = async (
  product: ReleaseProduct = "desktop",
): Promise<ReleaseRecord[]> => {
  const wire = await fetchAllReleasesCached(product);
  return wire.map(hydrate);
};

export const getReleaseByVersion = async (
  version: string,
  product: ReleaseProduct = "desktop",
): Promise<ReleaseRecord | null> => {
  const wire = await fetchReleaseByVersionCached(version, product);
  return wire ? hydrate(wire) : null;
};

const fetchAllReleaseVersionsCached = (product: ReleaseProduct) =>
  unstable_cache(
    async () => {
      const rows = await db
        .select({ version: releases.version, updatedAt: releases.updatedAt })
        .from(releases)
        .where(eq(releases.product, product))
        .orderBy(desc(releases.pubDate));
      return rows.map((r) => ({
        version: r.version,
        updatedAt: r.updatedAt.toISOString(),
      }));
    },
    ["releases-versions-v3", product],
    { tags: [RELEASES_CACHE_TAG] },
  )();

export const getAllReleaseVersions = async (
  product: ReleaseProduct = "desktop",
): Promise<{ version: string; updatedAt: Date }[]> => {
  const wire = await fetchAllReleaseVersionsCached(product);
  return wire.map((r) => ({
    version: r.version,
    updatedAt: new Date(r.updatedAt),
  }));
};

const fetchAllProductReleaseVersionsCached = unstable_cache(
  async () => {
    const rows = await db
      .select({
        product: releases.product,
        version: releases.version,
        updatedAt: releases.updatedAt,
      })
      .from(releases)
      .orderBy(desc(releases.pubDate));
    return rows.map((r) => ({
      product: r.product,
      version: r.version,
      updatedAt: r.updatedAt.toISOString(),
    }));
  },
  ["releases-all-product-versions-v3"],
  { tags: [RELEASES_CACHE_TAG] },
);

export const getAllProductReleaseVersions = async (): Promise<
  { product: ReleaseProduct; version: string; updatedAt: Date }[]
> => {
  const wire = await fetchAllProductReleaseVersionsCached();
  return wire.map((r) => ({
    product: r.product,
    version: r.version,
    updatedAt: new Date(r.updatedAt),
  }));
};
