import "server-only";

import { eq } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { z } from "zod";

import { db } from "@/db/client";
import { releases } from "@/db/schema";

import { type ParsedRelease, parseStableJson } from "./changelog-parser";
import {
  DESKTOP_STABLE_FEED_URL,
  desktopFeedSchema,
} from "./release-feed/flarerelease-downloads";

export const RELEASES_CACHE_TAG = "changelog";
const feedSchema = desktopFeedSchema.extend({ channel: z.literal("stable") });

export type SyncResult =
  | { status: "inserted"; version: string }
  | { status: "updated"; version: string }
  | { status: "unchanged"; version: string }
  | { status: "skipped"; reason: string };

async function fetchStableJson(signal?: AbortSignal): Promise<unknown> {
  const timeout = AbortSignal.timeout(5000);
  const res = await fetch(DESKTOP_STABLE_FEED_URL, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    cache: "no-store",
    headers: { accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`FlareRelease desktop stable feed HTTP ${res.status}`);
  }
  return res.json();
}

function upsertRelease(
  parsed: ParsedRelease,
  feed: z.infer<typeof feedSchema>,
): SyncResult {
  const fullPayload = {
    version: parsed.version,
    pubDate: parsed.pubDate,
    notesEn: parsed.notesEn,
    notesZh: parsed.notesZh || parsed.notesEn,
    platforms: parsed.platforms,
    rawPayload: { ...feed, ...parsed.raw },
  };

  return db.transaction(
    (tx): SyncResult => {
      const row = tx
        .select()
        .from(releases)
        .where(eq(releases.version, parsed.version))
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

export async function syncLatestRelease(
  signal?: AbortSignal,
): Promise<SyncResult> {
  let parsed: ParsedRelease;
  let feed: z.infer<typeof feedSchema>;
  try {
    const raw = await fetchStableJson(signal);
    feed = feedSchema.parse(raw);
    parsed = parseStableJson(raw);
  } catch (error) {
    const reason =
      error instanceof Error ? error.message : "FlareRelease sync failed";
    return { status: "skipped", reason };
  }

  const result = upsertRelease(parsed, feed);
  if (result.status === "inserted" || result.status === "updated") {
    revalidateTag(RELEASES_CACHE_TAG);
  }
  return result;
}
