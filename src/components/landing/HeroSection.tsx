import { Github, Star } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { IOS_APP_STORE_URL, IOS_TESTFLIGHT_URL } from "@/lib/mobile-releases";

import { defaultHeroFilmLang } from "./hero-film-config";
import { HeroDownloadCta } from "./HeroDownloadCta";
import { HeroFilmStage } from "./HeroFilmStage";
import { PlatformGlyph } from "./PlatformGlyphs";

const platforms = [
  ["mac", "macOS"],
  ["win", "Windows"],
  ["linux", "Linux"],
  ["ios", "iOS"],
  ["android", "Android"],
  ["cli", "CLI"],
] as const;

export async function HeroSection({
  stars,
  androidUrl,
}: {
  stars: number | null;
  androidUrl: string;
}) {
  const [locale, t, tFilm, tDl, tOg] = await Promise.all([
    getLocale(),
    getTranslations("landing.hero"),
    getTranslations("landing.hero.videoFilm"),
    getTranslations("landing.download"),
    getTranslations("og.home"),
  ]);

  const defaultFilmLang = defaultHeroFilmLang(locale);
  const isChinese = locale === "zh" || locale === "zh-TW";
  const isCjk = isChinese || locale === "ja" || locale === "ko";

  // A mobile line break carries the pause. Keep the punctuation for speech.
  function headlinePart(text: string) {
    if (!isChinese || !/[，。]$/.test(text)) return text;
    return (
      <>
        {text.slice(0, -1)}
        <span className="max-sm:sr-only max-sm:start-1/2">
          {text.slice(-1)}
        </span>
      </>
    );
  }

  return (
    <section
      id="top"
      className="relative isolate overflow-clip pt-[clamp(96px,13svh,112px)] pb-3 sm:pt-[clamp(108px,15svh,134px)]"
    >
      <div
        aria-hidden
        className="hero-editorial-wash pointer-events-none absolute inset-x-0 top-0 -z-20 h-[620px]"
      />

      <div className="landing-shell">
        <div className="mx-auto max-w-[960px]">
          <div className="mx-auto flex max-w-[960px] flex-col items-center text-center">
            <div className="mb-[clamp(16px,2.4svh,20px)] inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 rounded-full border border-black/[0.08] bg-white/80 px-3.5 py-1 text-[12.5px] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.03)] backdrop-blur-md sm:mb-[clamp(18px,calc(5svh-17px),28px)] dark:border-white/[0.11] dark:bg-white/[0.06]">
              <span className="inline-flex items-center gap-1.5 font-semibold tracking-[0.04em] text-[var(--apple-blue)] uppercase">
                <span
                  aria-hidden
                  className="size-1.5 rounded-full bg-[var(--apple-blue)]"
                />
                {tOg("eyebrow")}
              </span>
              <span
                aria-hidden
                className="h-3 w-px bg-[var(--apple-hairline-strong)]"
              />
              <a
                href="https://github.com/UniClipboard/UniClipboard"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[var(--apple-ink-secondary)] transition-colors hover:text-[var(--apple-ink)]"
              >
                <Github className="size-3.5" />
                {stars === null ? (
                  t("starsFallback")
                ) : (
                  <>
                    <Star className="size-3 fill-amber-400 text-amber-500" />
                    <span className="font-semibold text-[var(--apple-ink)] tabular-nums">
                      {new Intl.NumberFormat(locale, {
                        notation: "compact",
                        maximumFractionDigits: 1,
                      }).format(stars)}
                    </span>
                    <span className="hidden sm:inline">{t("starsSuffix")}</span>
                  </>
                )}
              </a>
            </div>

            <h1 className="text-[clamp(2rem,4.5vw,4rem)] leading-[1.1] font-bold tracking-[-0.035em] text-balance [&:lang(zh)]:text-[clamp(2.4rem,4.8vw,4rem)]">
              <span className="inline-block max-sm:[&:lang(zh)]:block">
                {headlinePart(t("title"))}
              </span>
              {isCjk ? "" : " "}
              <span className="inline-block text-[var(--apple-blue)] max-sm:[&:lang(zh)]:block sm:[&:lang(zh)]:-me-[0.55em]">
                {headlinePart(t("titleLine2"))}
              </span>
            </h1>

            <p className="mt-4 max-w-[39rem] text-base leading-[1.6] text-balance whitespace-pre-line text-[var(--apple-ink-secondary)] sm:mt-[clamp(18px,calc(7svh-31px),32px)] sm:text-[18px]">
              <span className="md:hidden">{t("descriptionMobile")}</span>
              <span className="hidden md:inline">{t("description")}</span>
            </p>
          </div>

          <HeroFilmStage
            defaultLang={defaultFilmLang}
            labels={{
              videoLabel: t("videoLabel"),
              watch: tFilm("watch"),
              replay: tFilm("replay"),
              play: t("videoPlay"),
              pause: t("videoPause"),
              duration: t("videoDuration"),
              mute: tFilm("mute"),
              unmute: tFilm("unmute"),
              fullscreen: tFilm("fullscreen"),
              exitFullscreen: tFilm("exitFullscreen"),
              chaptersLabel: tFilm("chaptersLabel"),
              prevShot: tFilm("prevShot"),
              nextShot: tFilm("nextShot"),
              filmLangLabel: tFilm("filmLangLabel"),
              playError: tFilm("playError"),
            }}
          >
            <HeroDownloadCta
              defaultLabel={tDl("ctaPrimaryGeneric")}
              desktopLabels={{
                win: t("downloadFor", { platform: "Windows" }),
                mac: t("downloadFor", { platform: "macOS" }),
                linux: t("downloadFor", { platform: "Linux" }),
              }}
              iosLabel={t("mobileBadgeIOS")}
              iosHref={IOS_APP_STORE_URL}
              iosFallbackHref={IOS_TESTFLIGHT_URL}
              iosFallbackLabel={t("iosBanner.fallbackCta")}
              iosFallbackPrefix={t("iosBanner.fallbackPrefix")}
              androidLabel={t("mobileBadgeAndroid")}
              androidUrl={androidUrl}
            />
          </HeroFilmStage>

          <nav
            aria-label={tDl("ctaOtherPlatforms")}
            className="mt-4 grid grid-cols-3 border-b border-[var(--apple-hairline-strong)] pb-4 sm:mt-6 sm:grid-cols-6 sm:pb-6"
          >
            {platforms.map(([os, label]) => (
              <Link
                key={os}
                href={`/download#platform-${os}`}
                prefetch={false}
                className="group flex min-h-11 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold text-[var(--apple-ink-secondary)] transition-colors hover:text-[var(--apple-blue)] sm:gap-2 md:text-[15px]"
              >
                <span
                  aria-hidden
                  className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5"
                >
                  <PlatformGlyph os={os} size={19} />
                </span>
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
