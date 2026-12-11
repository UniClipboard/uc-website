import { monogramFor } from "./sponsors";

export type SponsorsSvgTheme = "light" | "dark";

export type SvgSponsorInput = {
  id: string;
  name: string;
  /** Pre-inlined `data:image/...;base64,...` URI, or undefined to render initials fallback. */
  avatarDataUri?: string;
};

type ThemePalette = {
  textPrimary: string;
  textMuted: string;
  accent: string;
  divider: string;
  avatarRing: string;
};

const PALETTES: Record<SponsorsSvgTheme, ThemePalette> = {
  light: {
    textPrimary: "#0f172a",
    textMuted: "#64748b",
    accent: "#0891b2",
    divider: "#e2e8f0",
    avatarRing: "#e2e8f0",
  },
  dark: {
    textPrimary: "#f0f6fc",
    textMuted: "#8b949e",
    accent: "#22d3ee",
    divider: "#21262d",
    avatarRing: "#30363d",
  },
};

/** Soft solid background colors with strong contrast for white fallback initials. */
const FALLBACK_BG_COLORS = [
  "#5b6abf", // indigo
  "#2e9b78", // emerald
  "#c95b8d", // pink
  "#d97742", // orange
  "#2b8ec2", // sky
  "#8462c9", // purple
  "#2a9d8f", // teal
  "#64748b", // slate
] as const;

export const SVG_WIDTH = 820;
const COLS = 6;
const COL_W = 122;
const ROW_H = 88;
const FIRST_ROW_CY = 78;
const AVATAR_R = 24;
const AVATAR_RING_R = 26;
const AVATAR_INNER_HIGHLIGHT_R = 23.5;
const NAME_OFFSET_Y = 40;
const NAME_MAX_WIDTH = 108;
const EMPTY_STATE_HEIGHT = 136;

const FONT_FAMILY =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";

const ALLOWED_IMAGE_MIMES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/gif",
  "image/avif",
]);

const MAX_REMOTE_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB safety cap
const DEFAULT_FETCH_TIMEOUT_MS = 2500;
const DEFAULT_FETCH_CONCURRENCY = 6;

export function parseSponsorsSvgTheme(
  value: string | null | undefined,
): SponsorsSvgTheme {
  return value === "dark" ? "dark" : "light";
}

export function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Rough pixel width estimate for 12px sans-serif text so long names are
 * truncated before they collide with neighbouring columns (`col_w = 122`).
 */
function estimateCharWidth(ch: string): number {
  const code = ch.codePointAt(0) ?? 0;
  // CJK Unified Ideographs, Hiragana, Katakana, Hangul, Fullwidth forms, Emoji
  if (
    (code >= 0x1100 && code <= 0x11ff) ||
    (code >= 0x2e80 && code <= 0x9fff) ||
    (code >= 0xac00 && code <= 0xd7af) ||
    (code >= 0xf900 && code <= 0xfaff) ||
    (code >= 0xff00 && code <= 0xff60) ||
    code >= 0x1f300
  ) {
    return 12;
  }
  if ("ilI1.,;:'|`! ".includes(ch)) return 3.6;
  if ("mwMW@#%&".includes(ch)) return 9.6;
  if (code >= 0x41 && code <= 0x5a) return 7.8; // A-Z
  return 6.8;
}

export function truncateDisplayName(
  name: string,
  maxWidth: number = NAME_MAX_WIDTH,
): string {
  const trimmed = name.trim();
  if (!trimmed) return "";

  const chars = Array.from(trimmed);
  let total = 0;
  for (const ch of chars) {
    total += estimateCharWidth(ch);
  }
  if (total <= maxWidth) return trimmed;

  const ellipsisWidth = 9.5;
  const budget = Math.max(0, maxWidth - ellipsisWidth);
  let acc = 0;
  let end = 0;
  for (const ch of chars) {
    const w = estimateCharWidth(ch);
    if (acc + w > budget) break;
    acc += w;
    end += 1;
  }
  const prefix = chars.slice(0, Math.max(1, end)).join("").trimEnd();
  return `${prefix}…`;
}

export function fallbackColorFor(name: string): string {
  const trimmed = name.trim();
  let hash = 0;
  for (let i = 0; i < trimmed.length; i += 1) {
    hash = (hash * 31 + trimmed.charCodeAt(i)) | 0;
  }
  return FALLBACK_BG_COLORS[Math.abs(hash) % FALLBACK_BG_COLORS.length];
}

export function calculateSponsorsSvgHeight(count: number): number {
  if (count <= 0) return EMPTY_STATE_HEIGHT;
  const rows = Math.ceil(count / COLS);
  return 62 + rows * ROW_H + 36;
}

export function renderSponsorsSvg(
  sponsors: readonly SvgSponsorInput[],
  theme: SponsorsSvgTheme = "light",
): string {
  const palette = PALETTES[theme];
  const height = calculateSponsorsSvgHeight(sponsors.length);

  const defs: string[] = [];
  const items: string[] = [];

  if (sponsors.length === 0) {
    items.push(
      `  <text x="${SVG_WIDTH / 2}" y="78" text-anchor="middle" font-size="13" fill="${palette.textMuted}">Be the first to sponsor Unic</text>`,
    );
  } else {
    const rows = Math.ceil(sponsors.length / COLS);
    let globalIndex = 0;

    for (let row = 0; row < rows; row += 1) {
      const rowSponsors = sponsors.slice(row * COLS, (row + 1) * COLS);
      const rowLen = rowSponsors.length;
      const rowW = (rowLen - 1) * COL_W;
      const x0 = (SVG_WIDTH - rowW) / 2;
      const cy = FIRST_ROW_CY + row * ROW_H;

      for (let col = 0; col < rowLen; col += 1) {
        const sponsor = rowSponsors[col];
        const cx = x0 + col * COL_W;
        const displayName = escapeXml(truncateDisplayName(sponsor.name));
        const avatarDataUri = sponsor.avatarDataUri;

        if (avatarDataUri && avatarDataUri.startsWith("data:image/")) {
          const clipId = `sponsor-clip-${globalIndex}`;
          defs.push(
            `    <clipPath id="${clipId}"><circle cx="${cx}" cy="${cy}" r="${AVATAR_R}"/></clipPath>`,
          );
          items.push(
            `  <g>`,
            `    <image href="${escapeXml(avatarDataUri)}" x="${cx - AVATAR_R}" y="${cy - AVATAR_R}" width="${AVATAR_R * 2}" height="${AVATAR_R * 2}" clip-path="url(#${clipId})" preserveAspectRatio="xMidYMid slice"/>`,
            `    <circle cx="${cx}" cy="${cy}" r="${AVATAR_INNER_HIGHLIGHT_R}" fill="none" stroke="#ffffff" stroke-opacity="0.16" stroke-width="1"/>`,
            `    <circle cx="${cx}" cy="${cy}" r="${AVATAR_RING_R}" fill="none" stroke="${palette.avatarRing}" stroke-width="1"/>`,
            `    <text x="${cx}" y="${cy + NAME_OFFSET_Y}" text-anchor="middle" font-size="12" font-weight="550" fill="${palette.textPrimary}">${displayName}</text>`,
            `  </g>`,
          );
        } else {
          const bg = fallbackColorFor(sponsor.name);
          const initials = escapeXml(monogramFor(sponsor.name).initials || "?");
          items.push(
            `  <g>`,
            `    <circle cx="${cx}" cy="${cy}" r="${AVATAR_R}" fill="${bg}"/>`,
            `    <text x="${cx}" y="${cy + 6}" text-anchor="middle" font-size="17" font-weight="600" fill="#ffffff">${initials}</text>`,
            `    <circle cx="${cx}" cy="${cy}" r="${AVATAR_INNER_HIGHLIGHT_R}" fill="none" stroke="#ffffff" stroke-opacity="0.16" stroke-width="1"/>`,
            `    <circle cx="${cx}" cy="${cy}" r="${AVATAR_RING_R}" fill="none" stroke="${palette.avatarRing}" stroke-width="1"/>`,
            `    <text x="${cx}" y="${cy + NAME_OFFSET_Y}" text-anchor="middle" font-size="12" font-weight="550" fill="${palette.textPrimary}">${displayName}</text>`,
            `  </g>`,
          );
        }

        globalIndex += 1;
      }
    }
  }

  const defsBlock =
    defs.length > 0 ? `  <defs>\n${defs.join("\n")}\n  </defs>\n` : "";

  const footerY = height - 14;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${SVG_WIDTH}" height="${height}" viewBox="0 0 ${SVG_WIDTH} ${height}" role="img" aria-label="Unic Sponsors" font-family="${FONT_FAMILY}">`,
    `${defsBlock}  <line x1="230" y1="24" x2="352" y2="24" stroke="${palette.divider}" stroke-width="1"/>`,
    `  <text x="${SVG_WIDTH / 2}" y="28" text-anchor="middle" font-size="11.5" font-weight="600" letter-spacing="1.8" fill="${palette.textMuted}">SPONSORS</text>`,
    `  <line x1="468" y1="24" x2="590" y2="24" stroke="${palette.divider}" stroke-width="1"/>`,
    ...items,
    `  <text x="${SVG_WIDTH / 2}" y="${footerY}" text-anchor="middle" font-size="11.5" fill="${palette.textMuted}">Support Unic development&#160;&#160;·&#160;&#160;<tspan fill="${palette.accent}" font-weight="600">uniclipboard.app →</tspan></text>`,
    `</svg>`,
  ].join("\n");
}

/**
 * Request a compact 96px thumbnail for known avatar CDNs (e.g. GitHub) so
 * inlined base64 images keep the SVG payload small and fast for GitHub Camo.
 */
export function optimizeAvatarFetchUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.hostname === "avatars.githubusercontent.com") {
      parsed.searchParams.set("s", "96");
      return parsed.toString();
    }
    return rawUrl;
  } catch {
    return rawUrl;
  }
}

export type LocalAvatarLoader = (
  id: string,
  version: string,
) => Promise<{ data: Buffer; mime: string } | null>;

export type AvatarFetcher = (
  url: string,
  signal: AbortSignal,
) => Promise<Response>;

export type AvatarImageOptimizer = (
  buffer: Buffer,
  mime: string,
) => Promise<{ data: Buffer; mime: string }>;

const LOCAL_AVATAR_RE =
  /^\/api\/sponsor-avatar\/([0-9a-f-]{36})(?:\?v=(\d{1,15}))?$/i;

async function resolveSingleAvatarDataUri(
  avatarUrl: string | undefined,
  options: {
    loadLocalAvatar?: LocalAvatarLoader;
    fetchImpl: AvatarFetcher;
    optimizeImage?: AvatarImageOptimizer;
    timeoutMs: number;
  },
): Promise<string | undefined> {
  if (!avatarUrl) return undefined;

  if (avatarUrl.startsWith("data:image/")) {
    return avatarUrl;
  }

  const localMatch = avatarUrl.match(LOCAL_AVATAR_RE);
  if (localMatch && options.loadLocalAvatar) {
    try {
      const local = await options.loadLocalAvatar(
        localMatch[1],
        localMatch[2] ?? "",
      );
      if (!local || local.data.length === 0) return undefined;
      const mime = local.mime.split(";")[0].trim().toLowerCase();
      if (!ALLOWED_IMAGE_MIMES.has(mime)) return undefined;
      return `data:${mime};base64,${local.data.toString("base64")}`;
    } catch {
      return undefined;
    }
  }

  if (!/^https?:\/\//i.test(avatarUrl)) {
    return undefined;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs);
  try {
    const targetUrl = optimizeAvatarFetchUrl(avatarUrl);
    const res = await options.fetchImpl(targetUrl, controller.signal);
    if (!res.ok) return undefined;

    const rawMime = res.headers
      .get("content-type")
      ?.split(";")[0]
      ?.trim()
      .toLowerCase();
    if (!rawMime || !ALLOWED_IMAGE_MIMES.has(rawMime)) return undefined;

    const contentLength = Number(res.headers.get("content-length") ?? "0");
    if (contentLength > MAX_REMOTE_AVATAR_BYTES) return undefined;

    const arrayBuffer = await res.arrayBuffer();
    if (
      arrayBuffer.byteLength === 0 ||
      arrayBuffer.byteLength > MAX_REMOTE_AVATAR_BYTES
    ) {
      return undefined;
    }

    let finalMime = rawMime === "image/jpg" ? "image/jpeg" : rawMime;
    let finalBuffer: Buffer = Buffer.from(arrayBuffer);

    if (options.optimizeImage) {
      try {
        const optimized = await options.optimizeImage(finalBuffer, finalMime);
        if (optimized.data.length > 0) {
          finalBuffer = optimized.data;
          finalMime = optimized.mime;
        }
      } catch {
        // Fall back to original bytes if optimization fails.
      }
    }

    return `data:${finalMime};base64,${finalBuffer.toString("base64")}`;
  } catch {
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}

export async function inlineSponsorAvatars(
  sponsors: readonly { id: string; name: string; avatar?: string }[],
  options: {
    loadLocalAvatar?: LocalAvatarLoader;
    fetchImpl?: AvatarFetcher;
    optimizeImage?: AvatarImageOptimizer;
    timeoutMs?: number;
    concurrency?: number;
  } = {},
): Promise<SvgSponsorInput[]> {
  const fetchImpl: AvatarFetcher =
    options.fetchImpl ??
    ((url, signal) =>
      fetch(url, {
        signal,
        headers: { "User-Agent": "uniclipboard-sponsors-svg" },
        cache: "no-store",
      }));
  const timeoutMs = options.timeoutMs ?? DEFAULT_FETCH_TIMEOUT_MS;
  const concurrency = Math.max(
    1,
    options.concurrency ?? DEFAULT_FETCH_CONCURRENCY,
  );

  const results = new Array<SvgSponsorInput>(sponsors.length);
  let cursor = 0;

  async function worker() {
    while (cursor < sponsors.length) {
      const idx = cursor;
      cursor += 1;
      const sponsor = sponsors[idx];
      const avatarDataUri = await resolveSingleAvatarDataUri(sponsor.avatar, {
        loadLocalAvatar: options.loadLocalAvatar,
        fetchImpl,
        optimizeImage: options.optimizeImage,
        timeoutMs,
      });
      results[idx] = {
        id: sponsor.id,
        name: sponsor.name,
        avatarDataUri,
      };
    }
  }

  const workerCount = Math.min(concurrency, sponsors.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return results;
}
