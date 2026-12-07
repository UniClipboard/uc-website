import {
  Cormorant_Garamond,
  JetBrains_Mono,
  Noto_Sans_Arabic,
  Noto_Sans_Devanagari,
  Pixelify_Sans,
  Plus_Jakarta_Sans,
  Silkscreen,
} from "next/font/google";
import localFont from "next/font/local";

import { metaFor } from "@/i18n/locale-meta";

// Unified pixel screen typography:
// - Pixelify Sans for Latin (incl. Latin-ext diacritics) & Cyrillic headings/body
// - Silkscreen for micro-pixel HUD labels & the wordmark
// - Fusion Pixel 12px for CJK (zh, zh-TW, ja, ko), loaded ONLY on CJK locales
// - Noto Sans Arabic / Devanagari as clean non-pixel fallbacks for scripts that
//   cannot be pixelated, loaded ONLY on their respective locales.
const fontSans = Pixelify_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const fontSansCyrillic = Pixelify_Sans({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const fontMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

const fontMonoCyrillic = JetBrains_Mono({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

const fontSerif = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const fontPixel = Silkscreen({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "700"],
  variable: "--font-pixel",
  display: "swap",
});

const fontPixelCjk = localFont({
  src: "../../node_modules/@fontsource/fusion-pixel-12px-proportional-sc/files/fusion-pixel-12px-proportional-sc-latin-400-normal.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-pixel-cjk",
  display: "swap",
});

const fontArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fallback-sans",
  display: "swap",
});

const fontDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fallback-sans",
  display: "swap",
});

const fontApple = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-apple",
  display: "swap",
});

const latinFonts = `${fontSans.variable} ${fontApple.variable} ${fontMono.variable} ${fontSerif.variable} ${fontPixel.variable}`;
const cyrillicFonts = `${fontSansCyrillic.variable} ${fontApple.variable} ${fontMonoCyrillic.variable} ${fontSerif.variable} ${fontPixel.variable}`;
const cjkFonts = `${fontSans.variable} ${fontApple.variable} ${fontMono.variable} ${fontSerif.variable} ${fontPixel.variable} ${fontPixelCjk.variable}`;
const arabicFonts = `${fontSans.variable} ${fontApple.variable} ${fontMono.variable} ${fontSerif.variable} ${fontPixel.variable} ${fontArabic.variable}`;
const devanagariFonts = `${fontSans.variable} ${fontApple.variable} ${fontMono.variable} ${fontSerif.variable} ${fontPixel.variable} ${fontDevanagari.variable}`;

export const fontsFor = (locale: string) => {
  const script = metaFor(locale).script;
  if (script === "cjk") return cjkFonts;
  if (script === "cyrillic") return cyrillicFonts;
  if (script === "arabic") return arabicFonts;
  if (script === "devanagari") return devanagariFonts;
  return latinFonts;
};
