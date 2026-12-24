import { Geist, Geist_Mono } from "next/font/google";

import { metaFor } from "@/i18n/locale-meta";

// Geist in only the subsets a locale renders. Scripts Geist lacks (CJK,
// Arabic, Devanagari, Thai) fall through to the per-language system stacks in
// globals.css; Geist still draws their Latin text and digits.
const sans = Geist({
  preload: false,
  variable: "--try-font-sans",
  display: "swap",
});

// Mono only renders sizes, percentages, codes and file-type badges, which
// stay Latin in every locale.
const mono = Geist_Mono({
  preload: false,
  variable: "--try-font-mono",
  display: "swap",
});

export const tryFontsFor = (locale: string) =>
  metaFor(locale).fonts === "system"
    ? mono.variable
    : `${sans.variable} ${mono.variable}`;
