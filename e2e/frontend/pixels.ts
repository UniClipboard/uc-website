import { createHash } from "node:crypto";

import sharp from "sharp";

async function decode(png: Buffer) {
  const {
    data,
    info: { width, height },
  } = await sharp(png)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, width, height };
}

// Compare decoded pixels, including antialiasing. Missing rows/columns count
// even if the added area is white. PNG metadata and compression don't count.
export async function comparePixels(
  expected: Buffer,
  actual: Buffer,
  identity: string,
) {
  const [a, b] = await Promise.all([decode(expected), decode(actual)]);
  const width = Math.max(a.width, b.width),
    height = Math.max(a.height, b.height);
  const sizes = { expected: [a.width, a.height], actual: [b.width, b.height] };
  if (a.width === b.width && a.height === b.height && a.data.equals(b.data))
    return { sizes, changed: 0 };
  const out = Buffer.alloc(width * height * 3, 255);
  let changed = 0,
    left = width,
    top = height,
    right = 0,
    bottom = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 3;
      const before =
        x < a.width && y < a.height
          ? a.data.readUInt32BE((y * a.width + x) * 4)
          : undefined;
      const after =
        x < b.width && y < b.height
          ? b.data.readUInt32BE((y * b.width + x) * 4)
          : undefined;
      if (before === after) {
        if (after !== undefined) {
          const grey =
            180 +
            Math.floor(
              ((after >>> 24) +
                ((after >>> 16) & 255) +
                ((after >>> 8) & 255)) /
                11,
            );
          out[i] = out[i + 1] = out[i + 2] = grey;
        }
        continue;
      }
      out[i] = 230;
      out[i + 1] = 0;
      out[i + 2] = 65;
      changed++;
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x);
      bottom = Math.max(bottom, y);
    }
  }
  const diff = await sharp(out, { raw: { width, height, channels: 3 } })
    .png()
    .toBuffer();
  const digest = createHash("sha256")
    .update(JSON.stringify({ identity, sizes }))
    .update(a.data)
    .update(b.data)
    .digest("hex");
  return { sizes, changed, bounds: { left, top, right, bottom }, digest, diff };
}

export function reviewReason(
  reviews: unknown,
  digest: string | undefined,
  platform = process.platform,
) {
  if (
    !reviews ||
    typeof reviews !== "object" ||
    !Object.hasOwn(reviews, platform)
  )
    return;
  const review = (reviews as Record<string, unknown>)[platform];
  if (
    digest &&
    review &&
    typeof review === "object" &&
    "digest" in review &&
    review.digest === digest &&
    "reason" in review &&
    typeof review.reason === "string"
  )
    return review.reason.trim() || undefined;
}
