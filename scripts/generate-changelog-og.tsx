import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { Renderer } from "@takumi-rs/core";
import { ImageResponse } from "takumi-js/response";

import { OG_SIZE, OgFrame } from "../src/components/og/OgFrame";

const CHROME_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/124.0 Safari/537.36";

type FontSpec = {
  family: string;
  axes?: string;
  weight: number;
  style?: "normal" | "italic";
  text?: string;
};

async function fetchGoogleFont(spec: FontSpec): Promise<ArrayBuffer> {
  const family = spec.family.replace(/ /g, "+");
  const axes = spec.axes ?? `wght@${spec.weight}`;
  const params = [`family=${family}:${axes}`, "display=swap"];
  if (spec.text) params.push(`text=${encodeURIComponent(spec.text)}`);
  const cssUrl = `https://fonts.googleapis.com/css2?${params.join("&")}`;
  const cssRes = await fetch(cssUrl, { headers: { "User-Agent": CHROME_UA } });
  if (!cssRes.ok) {
    throw new Error(`Google Fonts CSS ${cssRes.status}: ${cssUrl}`);
  }
  const css = await cssRes.text();
  const fontUrl = css.match(/url\((https?:[^)]+)\)/)?.[1];
  if (!fontUrl) throw new Error(`Missing font URL in ${cssUrl}`);
  const fontRes = await fetch(fontUrl);
  if (!fontRes.ok) throw new Error(`Font binary ${fontRes.status}`);
  return fontRes.arrayBuffer();
}

type CardSpec = {
  filename: string;
  locale: "en" | "zh";
  eyebrow: string;
  title: string;
  subtitle: string;
  footer: string;
  platforms: readonly string[];
};

const CARDS: readonly CardSpec[] = [
  {
    filename: "og-changelog-en.png",
    locale: "en",
    eyebrow: "DESKTOP CHANGELOG",
    title: "Unic Desktop Changelog",
    subtitle:
      "What we shipped, what we fixed, and what we broke for macOS, Windows, and Linux.",
    footer: "uniclipboard.app/changelog",
    platforms: ["mac", "win", "linux"],
  },
  {
    filename: "og-changelog-zh.png",
    locale: "zh",
    eyebrow: "桌面端更新日志",
    title: "Unic 桌面端更新日志",
    subtitle: "macOS、Windows、Linux 稳定版的新功能、问题修复与变更记录。",
    footer: "uniclipboard.app/zh/changelog",
    platforms: ["mac", "win", "linux"],
  },
  {
    filename: "og-changelog-android-en.png",
    locale: "en",
    eyebrow: "ANDROID CHANGELOG",
    title: "Unic Android Changelog",
    subtitle: "Android stable releases, APK builds, and fixes.",
    footer: "uniclipboard.app/changelog/android",
    platforms: ["android", "apk"],
  },
  {
    filename: "og-changelog-android-zh.png",
    locale: "zh",
    eyebrow: "ANDROID 更新日志",
    title: "Unic Android 更新日志",
    subtitle: "Unic Android 稳定版发布说明、APK 构建与问题修复。",
    footer: "uniclipboard.app/zh/changelog/android",
    platforms: ["android", "apk"],
  },
];

async function renderCard(card: CardSpec, outDir: string): Promise<void> {
  const brand = "Unic";
  const subsetText = `${card.eyebrow}${card.title}${card.subtitle}${card.footer}${brand}${card.platforms.join("")}`;

  const fontTasks = [
    fetchGoogleFont({
      family: "Inter Tight",
      weight: 600,
      text: subsetText,
    }).then((data) => ({ name: "Inter Tight", data, weight: 600 })),
    fetchGoogleFont({
      family: "Inter Tight",
      weight: 700,
      text: subsetText,
    }).then((data) => ({ name: "Inter Tight", data, weight: 700 })),
    fetchGoogleFont({
      family: "Inter Tight",
      weight: 500,
      text: subsetText,
    }).then((data) => ({ name: "Inter Tight", data, weight: 500 })),
    fetchGoogleFont({
      family: "Cormorant Garamond",
      axes: "ital,wght@1,600",
      weight: 600,
      style: "italic",
      text: brand,
    }).then((data) => ({
      name: "Cormorant Garamond",
      data,
      weight: 600,
      style: "italic" as const,
    })),
  ];

  if (card.locale === "zh") {
    fontTasks.push(
      fetchGoogleFont({
        family: "Noto Sans SC",
        weight: 700,
        text: subsetText,
      }).then((data) => ({ name: "Locale Sans", data, weight: 700 })),
      fetchGoogleFont({
        family: "Noto Sans SC",
        weight: 500,
        text: subsetText,
      }).then((data) => ({ name: "Locale Sans", data, weight: 500 })),
    );
  }

  const fonts = await Promise.all(fontTasks);
  const renderer = new Renderer();
  await renderer.loadFonts(fonts);

  const response = new ImageResponse(
    <OgFrame
      eyebrow={card.eyebrow}
      title={card.title}
      subtitle={card.subtitle}
      footer={card.footer}
      locale={card.locale}
      brand={brand}
      platforms={card.platforms}
    />,
    { ...OG_SIZE, renderer },
  );

  const bytes = Buffer.from(await response.arrayBuffer());
  const outPath = join(outDir, card.filename);
  writeFileSync(outPath, bytes);
  console.log(`Generated ${outPath} (${bytes.length} bytes)`);
}

async function main() {
  const outDir = join(process.cwd(), "public");
  mkdirSync(outDir, { recursive: true });
  for (const card of CARDS) {
    await renderCard(card, outDir);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
