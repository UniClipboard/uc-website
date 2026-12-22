import { z } from "zod";

import type { AndroidRelease } from "@/lib/mobile-releases";

const DEFAULT_RELEASE_ORIGIN = "https://release.uniclipboard.app";
export const RELEASES_CACHE_TAG = "changelog";
export const DESKTOP_STABLE_FEED_URL = `${DEFAULT_RELEASE_ORIGIN}/v1/desktop/stable.json`;
export const ANDROID_STABLE_FEED_URL = `${DEFAULT_RELEASE_ORIGIN}/v1/android/stable.json`;
export const IOS_STABLE_FEED_URL = `${DEFAULT_RELEASE_ORIGIN}/v1/ios/stable.json`;
const GITHUB_RELEASES_URL =
  "https://github.com/UniClipboard/UniClipboard/releases";

export function getFlareReleaseOrigin(): string {
  const raw = process.env.FLARERELEASE_FEED_ORIGIN?.trim();
  if (!raw) return DEFAULT_RELEASE_ORIGIN;
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error("Invalid FLARERELEASE_FEED_ORIGIN URL");
  }
  const normalized = parsed.origin;
  if (
    normalized === DEFAULT_RELEASE_ORIGIN ||
    (parsed.protocol === "http:" &&
      (parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost"))
  ) {
    return normalized;
  }
  throw new Error(
    "FLARERELEASE_FEED_ORIGIN must be https://release.uniclipboard.app or loopback http://127.0.0.1|localhost",
  );
}

export function getDesktopStableFeedUrl(): string {
  return `${getFlareReleaseOrigin()}/v1/desktop/stable.json`;
}

export function getAndroidStableFeedUrl(): string {
  return `${getFlareReleaseOrigin()}/v1/android/stable.json`;
}

export function getIosStableFeedUrl(): string {
  return `${getFlareReleaseOrigin()}/v1/ios/stable.json`;
}

const buildSchema = z.object({
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  buildNumber: z.string().regex(/^[1-9]\d{0,8}$/),
});

export const desktopFeedSchema = buildSchema.extend({
  product: z.literal("desktop"),
  pub_date: z.string().optional(),
});

const desktopCatalogueSchema = z.object({
  product: z.literal("desktop"),
  version: z.string(),
  build_number: z.number().int().positive(),
  artifacts: z.array(
    z.object({
      target: z.string(),
      format: z.string(),
      file: z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/),
      updater: z.boolean(),
    }),
  ),
});

const desktopTargets = {
  "darwin-amd64": { os: "mac", arch: "amd64" },
  "darwin-arm64": { os: "mac", arch: "arm64" },
  "windows-amd64": { os: "win", arch: "amd64" },
  "windows-arm64": { os: "win", arch: "arm64" },
  "linux-amd64": { os: "linux", arch: "amd64" },
  "linux-arm64": { os: "linux", arch: "arm64" },
} as const;

type DesktopTarget = (typeof desktopTargets)[keyof typeof desktopTargets];

const installerExtensions: Record<DesktopTarget["os"], Map<string, string>> = {
  mac: new Map([["dmg", ".dmg"]]),
  win: new Map([
    ["setup.exe", ".exe"],
    ["portable.zip", ".zip"],
  ]),
  linux: new Map([
    ["AppImage", ".AppImage"],
    ["deb", ".deb"],
    ["rpm", ".rpm"],
    ["archlinux", ".pkg.tar.zst"],
  ]),
};

export const androidFeedSchema = buildSchema.extend({
  product: z.literal("android"),
  pub_date: z.string().optional(),
  artifacts: z.array(
    z.object({
      architecture: z.string(),
      format: z.string(),
      filename: z.string(),
      downloadUrl: z.url(),
    }),
  ),
});

export const iosFeedSchema = buildSchema.extend({
  product: z.literal("ios"),
  pub_date: z.string(),
  storeState: z.string().optional(),
  publicAvailability: z.string().optional(),
  changelog: z
    .object({
      en: z.string().refine((s) => s.trim().length > 0),
      zh: z.string().refine((s) => s.trim().length > 0),
    })
    .optional(),
});

const androidArchitectures = [
  "arm64-v8a",
  "armeabi-v7a",
  "x86_64",
  "universal",
];

async function readReleaseJson<T>(
  url: string,
  schema: z.ZodType<T>,
  revalidateSeconds = 1800,
) {
  try {
    const response = await fetch(url, {
      next: { revalidate: revalidateSeconds, tags: [RELEASES_CACHE_TAG] },
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const parsed = schema.safeParse(await response.json());
    if (!parsed.success) throw new Error("Invalid release data");
    return parsed.data;
  } catch (error) {
    console.warn(`[release-feed] ${url}:`, error);
    return null;
  }
}

export async function getDesktopStableVersion(): Promise<string | null> {
  const feed = await readReleaseJson(
    getDesktopStableFeedUrl(),
    desktopFeedSchema,
    3600,
  );
  return feed?.version ?? null;
}

export async function getDesktopDownloadRelease() {
  const origin = getFlareReleaseOrigin();
  const feed = await readReleaseJson(
    getDesktopStableFeedUrl(),
    desktopFeedSchema,
  );
  if (!feed) return null;

  const { version, buildNumber, pub_date: publishedAt } = feed;
  const base = `${origin}/artifacts/desktop/${version}/build.${buildNumber}`;
  // The feed selects the build. Its published catalogue lists the installers.
  const catalogue = await readReleaseJson(
    `${base}/release-manifest.json`,
    desktopCatalogueSchema,
  );

  const downloads = [];
  if (
    catalogue?.version === version &&
    String(catalogue.build_number) === buildNumber
  ) {
    for (const artifact of catalogue.artifacts) {
      if (artifact.updater || !Object.hasOwn(desktopTargets, artifact.target))
        continue;
      const target =
        desktopTargets[artifact.target as keyof typeof desktopTargets];
      const ext = installerExtensions[target.os].get(artifact.format);
      if (!ext || !artifact.file.endsWith(ext)) continue;
      downloads.push({ ...target, ext, url: `${base}/${artifact.file}` });
    }
  }

  return {
    version,
    publishedAt: publishedAt ?? null,
    downloads,
    releasePageUrl: `${GITHUB_RELEASES_URL}/tag/desktop/v${version}-build.${buildNumber}`,
  };
}

export async function getAndroidDownloadRelease(): Promise<AndroidRelease | null> {
  const origin = getFlareReleaseOrigin();
  const feed = await readReleaseJson(
    getAndroidStableFeedUrl(),
    androidFeedSchema,
  );
  if (!feed) return null;

  const { version, buildNumber, artifacts } = feed;
  const base = `${origin}/artifacts/android/${version}/build.${buildNumber}`;
  const items = androidArchitectures.flatMap((arch) => {
    const artifact = artifacts.find(
      (entry) =>
        entry.architecture === arch &&
        entry.format === "apk" &&
        /^[a-zA-Z0-9][a-zA-Z0-9._-]*\.apk$/.test(entry.filename) &&
        entry.downloadUrl === `${base}/${entry.filename}`,
    );
    return artifact
      ? [{ arch, url: artifact.downloadUrl, recommended: arch === "arm64-v8a" }]
      : [];
  });

  return {
    channel: "stable",
    version,
    releasePageUrl: `${GITHUB_RELEASES_URL}/tag/android/v${version}-build.${buildNumber}`,
    items,
    minOS: "Android 8+",
  };
}
