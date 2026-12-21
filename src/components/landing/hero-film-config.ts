export type HeroFilmLang = "zh" | "en";

export const HERO_FILM_DURATION = 32;

/**
 * Authored chapter boundaries (seconds) for the v5.1 32-second product film.
 * Each pair [cuts[i], cuts[i + 1]] defines one chapter's range and proportional width.
 */
export const HERO_FILM_CUTS = [0, 4, 8.5, 13, 17.5, 22, 26, 29, 32] as const;

export type HeroFilmEdition = {
  lang: HeroFilmLang;
  htmlLang: string;
  label: string;
  poster: string;
  src: string;
  src4k?: string;
  chapters: readonly string[];
};

const R2_HERO_BASE = (
  process.env.NEXT_PUBLIC_HERO_VIDEO_BASE_URL ||
  "https://assets.uniclipboard.app/hero/v5.1"
).replace(/\/$/, "");

export const HERO_FILMS: Record<HeroFilmLang, HeroFilmEdition> = {
  zh: {
    lang: "zh",
    htmlLang: "zh-Hans",
    label: "中文",
    poster: "/video/unic-hero-v5.1-zh.webp",
    src: `${R2_HERO_BASE}/unic-hero-v5.1-zh-1080p60.mp4`,
    src4k:
      process.env.NEXT_PUBLIC_HERO_VIDEO_4K_ZH_URL ||
      `${R2_HERO_BASE}/unic-hero-v5.1-zh-4k60.mp4`,
    chapters: [
      "手机和电脑，同一张图",
      "关掉窗口，继续同步",
      "搜索记录，回车粘贴",
      "用插件生成临时链接",
      "在本机查看接收回执",
      "从命令行发送文件",
      "一个剪贴板，五个平台",
      "让每一次复制更有用",
    ],
  },
  en: {
    lang: "en",
    htmlLang: "en",
    label: "EN",
    poster: "/video/unic-hero-v5.1-en.webp",
    src: `${R2_HERO_BASE}/unic-hero-v5.1-en-1080p60.mp4`,
    src4k:
      process.env.NEXT_PUBLIC_HERO_VIDEO_4K_EN_URL ||
      `${R2_HERO_BASE}/unic-hero-v5.1-en-4k60.mp4`,
    chapters: [
      "The same image on both devices",
      "Sync with the window closed",
      "Find and paste a clip",
      "Share a link with a plugin",
      "Check a receipt on this device",
      "Send a file from the CLI",
      "One clipboard. Five platforms.",
      "Make every copy more useful",
    ],
  },
};

export function defaultHeroFilmLang(locale: string): HeroFilmLang {
  return locale === "zh" || locale === "zh-TW" ? "zh" : "en";
}
