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

const fontSans = Pixelify_Sans({
  preload: false,
  variable: "--font-sans",
  display: "swap",
});

const fontMono = JetBrains_Mono({
  preload: false,
  variable: "--font-mono",
  display: "swap",
});

const fontSerif = Cormorant_Garamond({
  preload: false,
  style: "italic",
  variable: "--font-serif",
  display: "swap",
});

const fontPixel = Silkscreen({
  preload: false,
  weight: ["400", "700"],
  variable: "--font-pixel",
  display: "swap",
});

const fontPixelCjk = localFont({
  preload: false,
  src: "../../node_modules/@fontsource/fusion-pixel-12px-proportional-sc/files/fusion-pixel-12px-proportional-sc-latin-400-normal.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-pixel-cjk",
  display: "swap",
});

const fontArabic = Noto_Sans_Arabic({
  preload: false,
  variable: "--font-fallback-sans",
  display: "swap",
});

const fontDevanagari = Noto_Sans_Devanagari({
  preload: false,
  variable: "--font-fallback-sans",
  display: "swap",
});

const fontApple = Plus_Jakarta_Sans({
  preload: false,
  variable: "--font-apple",
  display: "swap",
});

const sharedFonts = `${fontSans.variable} ${fontApple.variable} ${fontMono.variable} ${fontSerif.variable} ${fontPixel.variable}`;

export const fontsFor = (locale: string) => {
  const script = metaFor(locale).script;
  if (script === "cjk") return `${sharedFonts} ${fontPixelCjk.variable}`;
  if (script === "arabic") return `${sharedFonts} ${fontArabic.variable}`;
  if (script === "devanagari")
    return `${sharedFonts} ${fontDevanagari.variable}`;
  return sharedFonts;
};
