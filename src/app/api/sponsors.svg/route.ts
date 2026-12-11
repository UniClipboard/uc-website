import { unstable_cache } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import sharp from "sharp";

import {
  getPublicSponsors,
  getSponsorAvatar,
  SPONSORS_PUBLIC_CACHE_TAG,
} from "@/lib/sponsors-store";
import {
  inlineSponsorAvatars,
  parseSponsorsSvgTheme,
  renderSponsorsSvg,
  type SponsorsSvgTheme,
} from "@/lib/sponsors-svg";

export const runtime = "nodejs";

const CACHE_CONTROL =
  "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400";

const INLINE_AVATAR_SIZE = 96;
const OPTIMIZE_THRESHOLD_BYTES = 16 * 1024;

async function optimizeRemoteAvatar(
  buffer: Buffer,
  mime: string,
): Promise<{ data: Buffer; mime: string }> {
  if (buffer.length <= OPTIMIZE_THRESHOLD_BYTES) {
    return { data: buffer, mime };
  }
  const out = await sharp(buffer)
    .rotate()
    .resize(INLINE_AVATAR_SIZE, INLINE_AVATAR_SIZE, {
      fit: "cover",
      position: "centre",
    })
    .webp({ quality: 80 })
    .toBuffer();
  return { data: out, mime: "image/webp" };
}

async function generateSponsorsSvgRaw(
  theme: SponsorsSvgTheme,
): Promise<string> {
  const sponsors = await getPublicSponsors();
  const inlined = await inlineSponsorAvatars(sponsors, {
    loadLocalAvatar: getSponsorAvatar,
    optimizeImage: optimizeRemoteAvatar,
  });
  return renderSponsorsSvg(inlined, theme);
}

const getCachedSponsorsSvg = (theme: SponsorsSvgTheme): Promise<string> =>
  unstable_cache(
    () => generateSponsorsSvgRaw(theme),
    ["sponsors", "svg", theme],
    {
      tags: [SPONSORS_PUBLIC_CACHE_TAG],
      revalidate: 3600,
    },
  )();

export async function GET(req: NextRequest) {
  const theme = parseSponsorsSvgTheme(req.nextUrl.searchParams.get("theme"));
  const svg = await getCachedSponsorsSvg(theme);

  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": CACHE_CONTROL,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
