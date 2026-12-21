import { Github, Star } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import {
  getAndroidPrimaryDownloadUrl,
  getAndroidRelease,
  IOS_APP_STORE_URL,
} from "@/lib/mobile-releases";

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

export async function HeroSection({ stars }: { stars: number | null }) {
  const locale = await getLocale();
  const t = await getTranslations("landing.hero");
  const tFilm = await getTranslations("landing.hero.videoFilm");
  const tDl = await getTranslations("landing.download");
  const tOg = await getTranslations("og.home");
  const androidRelease = await getAndroidRelease();

  const defaultFilmLang = defaultHeroFilmLang(locale);
  const isCjk =
    locale === "zh" || locale === "zh-TW" || locale === "ja" || locale === "ko";

  return (
    <section
      id="top"
      className="relative isolate overflow-clip pt-22 pb-4 sm:pt-24 lg:pt-[96px] lg:pb-8"
    >
      {/* Centered soft radial wash aligned with the floating navbar and cinema stage */}
      <div
        aria-hidden
        className="hero-editorial-wash pointer-events-none absolute inset-x-0 top-0 -z-20 h-[620px]"
      />

      <div className="landing-shell">
        <div className="mx-auto max-w-[1040px]">
          {/* Centered Keynote Header — unified visual axis, zero empty gaps, zero duplicate play buttons */}
          <div className="mx-auto flex max-w-[820px] flex-col items-center text-center">
            <div className="mb-3 inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 rounded-full border border-black/[0.08] bg-white/80 px-3.5 py-1 text-[12.5px] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.03)] backdrop-blur-md dark:border-white/[0.11] dark:bg-white/[0.06]">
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

            <h1 className="text-[clamp(2.25rem,7.8vw,3.75rem)] leading-[1.08] font-bold tracking-[-0.04em] text-balance lg:text-[clamp(2.9rem,4.3vw,3.75rem)]">
              <span className="inline-block">{t("title")}</span>
              {isCjk ? "" : " "}
              <span className="inline-block text-[var(--apple-blue)]">
                {t("titleLine2")}
              </span>
            </h1>

            <p className="mt-3 max-w-[36rem] text-[15.5px] leading-[1.56] text-pretty text-[var(--apple-ink-secondary)] sm:mt-3.5 sm:text-[17.5px]">
              <span className="md:hidden">{t("descriptionMobile")}</span>
              <span className="hidden md:inline">{t("description")}</span>
            </p>

            <div className="mt-5 flex w-full flex-col items-stretch justify-center sm:w-auto sm:flex-row sm:items-center">
              <HeroDownloadCta
                defaultLabel={tDl("ctaPrimaryGeneric")}
                iosLabel={t("mobileBadgeIOS")}
                iosHref={IOS_APP_STORE_URL}
                androidLabel={t("mobileBadgeAndroid")}
                androidUrl={getAndroidPrimaryDownloadUrl(androidRelease)}
              />
            </div>

            <a
              href="#faq-mobile"
              className="mt-2 inline-flex min-h-9 items-center rounded-md text-[13.5px] font-medium text-[var(--apple-ink-secondary)] underline-offset-4 hover:text-[var(--apple-ink)] hover:underline md:hidden"
            >
              {t("mobileBadge")}
            </a>
          </div>

          {/* Edge-aligned 16:9 Cinema Stage — shares exact horizontal margins with navbar & platform bar */}
          <HeroFilmStage
            defaultLang={defaultFilmLang}
            labels={{
              videoLabel: t("videoLabel"),
              watch: tFilm("watch"),
              replay: tFilm("replay"),
              play: t("videoPlay"),
              pause: t("videoPause"),
              duration: t("videoDuration"),
              withSound: tFilm("withSound"),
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
          />

          {/* Architectural 6-platform bar — edge-aligned with the cinema stage */}
          <nav
            aria-label={tDl("ctaOtherPlatforms")}
            className="mt-8 grid grid-cols-3 border-y border-[var(--apple-hairline-strong)] py-2.5 sm:mt-10 sm:grid-cols-6 sm:py-4"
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
