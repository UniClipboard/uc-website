import { Geist, Geist_Mono } from "next/font/google";

const sans = Geist({
  subsets: ["latin"],
  variable: "--try-font-sans",
  display: "swap",
});

const mono = Geist_Mono({
  preload: false,
  variable: "--try-font-mono",
  display: "swap",
});

export const tryFonts = `${sans.variable} ${mono.variable}`;
