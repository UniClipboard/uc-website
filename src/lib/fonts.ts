import {
  Cormorant_Garamond,
  JetBrains_Mono,
  Pixelify_Sans,
  Silkscreen,
} from "next/font/google";
import localFont from "next/font/local";

import { metaFor } from "@/i18n/locale-meta";

// Unified pixel screen typography: Pixelify Sans for Latin/Cyrillic headings &
// body copy, Silkscreen for micro-pixel HUD labels & the wordmark, and Fusion
// Pixel 12px (loaded ONLY on CJK locales so Latin pages pay zero CJK bytes).
const fontSans = Pixelify_Sans({
  subsets: ["latin"],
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
  subsets: ["latin"],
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
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const fontPixel = Silkscreen({
  subsets: ["latin"],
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

const latinFonts = `${fontSans.variable} ${fontMono.variable} ${fontSerif.variable} ${fontPixel.variable}`;
const cyrillicFonts = `${fontSansCyrillic.variable} ${fontMonoCyrillic.variable} ${fontSerif.variable} ${fontPixel.variable}`;
const cjkFonts = `${fontSans.variable} ${fontMono.variable} ${fontSerif.variable} ${fontPixel.variable} ${fontPixelCjk.variable}`;

export const fontsFor = (locale: string) => {
  const script = metaFor(locale).script;
  if (script === "cjk") return cjkFonts;
  if (script === "cyrillic") return cyrillicFonts;
  return latinFonts;
};
