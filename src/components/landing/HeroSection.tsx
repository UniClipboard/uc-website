import { Cpu, Github, Layers, Lock, Star } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import {
  getAndroidPrimaryDownloadUrl,
  getAndroidRelease,
  IOS_APP_STORE_URL,
} from "@/lib/mobile-releases";
import { getTryHref } from "@/lib/try-site";

import { GlassLinkButton } from "./GlassLinkButton";
import { HeroDownloadCta } from "./HeroDownloadCta";
import { HeroVideo } from "./HeroVideo";
import type { HeroVideoSource } from "./HeroVideoModal";
import { HeroMobileCta } from "./mobile/HeroMobileCta";
import { HeroVideoMobile } from "./mobile/HeroVideoMobile";

type Props = {
  stars: number | null;
};

export async function HeroSection({ stars }: Props) {
  const locale = await getLocale();
  const t = await getTranslations("landing.hero");
  const tDl = await getTranslations("landing.download");
  // Chosen by locale, not visitor IP: reading request headers here would turn
  // the whole home page into per-request SSR instead of ISR.
  const defaultVideoSource: HeroVideoSource =
    locale === "zh" ? "bilibili" : "youtube";
  const androidRelease = await getAndroidRelease();

  const downloadLabels = {
    primary: tDl("ctaPrimaryGeneric"),
    otherPlatforms: tDl("ctaOtherPlatforms"),
    tryOnline: t("tryCta"),
  };

  const formattedStars =
    stars !== null
      ? new Intl.NumberFormat(locale, {
          notation: "compact",
          maximumFractionDigits: 1,
        }).format(stars)
      : t("starsFallback");

  return (
    <section id="top" className="bg-[var(--bento-canvas)]">
      {/* Desktop / tablet — Dark Obsidian Keynote Bento Hero Frame */}
      <div className="hidden pt-[88px] pb-[48px] md:block lg:pt-[96px] lg:pb-[64px]">
        <div className="landing-shell">
          <div className="relative isolate overflow-hidden rounded-[36px] border border-white/[0.1] bg-[#07070a] px-8 pt-[64px] pb-[44px] text-[#f5f5f7] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.55)] lg:rounded-[42px] lg:px-14 lg:pt-[80px] lg:pb-[52px]">
            {/* Luminous sapphire keynote aura */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-20"
              style={{
                background:
                  "radial-gradient(64% 48% at 50% 0%, rgba(41, 151, 255, 0.3) 0%, rgba(99, 102, 241, 0.12) 44%, transparent 76%), radial-gradient(42% 38% at 15% 40%, rgba(56, 189, 248, 0.12) 0%, transparent 70%), radial-gradient(42% 38% at 85% 36%, rgba(129, 140, 248, 0.12) 0%, transparent 70%)",
              }}
            />
            {/* Optical grid for Liquid Glass button rim refraction */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)",
                backgroundSize: "44px 44px",
                maskImage:
                  "radial-gradient(ellipse 75% 58% at 50% 24%, black 18%, transparent 80%)",
                WebkitMaskImage:
                  "radial-gradient(ellipse 75% 58% at 50% 24%, black 18%, transparent 80%)",
              }}
            />

            {/* Header + CTAs (above-the-fold SSR-visible, no AnimateIn) */}
            <div className="mx-auto mb-11 flex max-w-[780px] flex-col items-center text-center">
              <div className="mb-6 flex flex-wrap items-center justify-center gap-2.5">
                <p className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.06] px-3.5 py-1 text-[12px] font-medium tracking-[0.02em] text-white/85 backdrop-blur-md">
                  <span
                    aria-hidden
                    className="size-1.5 rounded-full bg-[#2997ff]"
                  />
                  {t("eyebrow")}
                </p>
                <a
                  href="https://github.com/UniClipboard/UniClipboard"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.14] bg-white/[0.06] px-3 py-1 text-[12px] font-medium text-white/90 backdrop-blur-md transition-colors hover:bg-white/[0.12]"
                >
                  <Github className="size-3.5" strokeWidth={1.8} />
                  <Star className="size-3 fill-amber-400 text-amber-400" />
                  <span className="tabular-nums">{formattedStars}</span>
                  <span className="text-white/55">{t("starsSuffix")}</span>
                </a>
              </div>

              <h1
                className="mb-5 text-white"
                style={{
                  fontSize: "clamp(2.85rem, 5.8vw, 4.5rem)",
                  lineHeight: 1.05,
                  fontWeight: 600,
                  letterSpacing: "-0.038em",
                  textWrap: "balance",
                }}
              >
                {t("title")}
                <span className="text-white/55"> {t("titleLine2")}</span>
              </h1>

              <p
                className="mx-auto mb-8 text-white/70"
                style={{
                  fontSize: "clamp(1.0625rem, 1.65vw, 1.25rem)",
                  lineHeight: 1.55,
                  maxWidth: 600,
                  letterSpacing: "-0.014em",
                  textWrap: "pretty",
                }}
              >
                {t("description")}
              </p>

              <HeroDownloadCta labels={downloadLabels} darkSurface />
            </div>

            {/* Recessed Demo Video + 3 Translucent Bento Telemetry Pills */}
            <div className="mx-auto max-w-[980px]">
              <HeroVideo
                playLabel={t("videoPlay")}
                videoLabel={t("videoLabel")}
                openLabel={t("videoOpen")}
                closeLabel={t("videoClose")}
                youtubeLabel={t("videoSourceYoutube")}
                bilibiliLabel={t("videoSourceBilibili")}
                fallbackHint={t("videoFallbackHint")}
                defaultSource={defaultVideoSource}
                darkSurface
              />

              <div className="mt-5 grid grid-cols-3 gap-3.5 lg:gap-4">
                <div className="flex items-center justify-between gap-3 rounded-[20px] border border-white/[0.1] bg-white/[0.05] px-5 py-4 backdrop-blur-xl">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[13.5px] font-semibold text-white">
                      <Layers className="size-4 shrink-0 text-[#2997ff]" />
                      <span className="truncate">6 Platforms</span>
                    </div>
                    <div className="mt-0.5 truncate text-[12px] text-white/55">
                      macOS · Win · Linux · iOS · Android · CLI
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[13px] font-semibold text-[#2997ff]">
                    6×
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-[20px] border border-white/[0.1] bg-white/[0.05] px-5 py-4 backdrop-blur-xl">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[13.5px] font-semibold text-white">
                      <Cpu className="size-4 shrink-0 text-[#2997ff]" />
                      <span className="truncate">{t("free")}</span>
                    </div>
                    <div className="mt-0.5 truncate font-mono text-[11.5px] text-white/55">
                      unicd · AGPL-3.0
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-[#2997ff]/30 bg-[#2997ff]/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#2997ff]">
                    Go
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-[20px] border border-white/[0.1] bg-white/[0.05] px-5 py-4 backdrop-blur-xl">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[13.5px] font-semibold text-white">
                      <Lock className="size-4 shrink-0 text-emerald-400" />
                      <span className="truncate">{t("e2e")}</span>
                    </div>
                    <div className="mt-0.5 truncate font-mono text-[11.5px] text-white/55">
                      P2P · 6-digit code
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-emerald-400/30 bg-emerald-400/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-400">
                    E2E
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile — Matching Obsidian Keynote Bento Card */}
      <div className="pt-[82px] pb-[40px] md:hidden">
        <div className="landing-shell">
          <div className="relative isolate overflow-hidden rounded-[28px] border border-white/[0.1] bg-[#07070a] px-5 pt-9 pb-7 text-[#f5f5f7] shadow-[0_24px_64px_-20px_rgba(0,0,0,0.55)]">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10"
              style={{
                background:
                  "radial-gradient(80% 45% at 50% 0%, rgba(41, 151, 255, 0.28) 0%, rgba(99, 102, 241, 0.1) 48%, transparent 78%)",
              }}
            />

            <div className="flex flex-col items-center text-center">
              <p className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-white/[0.14] bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-white/85 backdrop-blur-md">
                <span
                  aria-hidden
                  className="size-1.5 rounded-full bg-[#2997ff]"
                />
                {t("eyebrow")}
              </p>

              <h1
                className="mb-4 text-white"
                style={{
                  fontSize: "clamp(2rem, 8.6vw, 2.75rem)",
                  lineHeight: 1.08,
                  fontWeight: 600,
                  letterSpacing: "-0.035em",
                  textWrap: "balance",
                }}
              >
                {t("title")}
                <span className="text-white/55"> {t("titleLine2")}</span>
              </h1>

              <p
                className="mx-auto mb-6 text-white/70"
                style={{
                  fontSize: 15,
                  lineHeight: 1.55,
                  maxWidth: 440,
                  textWrap: "pretty",
                }}
              >
                {t("descriptionMobile")}
              </p>
            </div>

            <HeroVideoMobile
              playLabel={t("videoPlay")}
              videoLabel={t("videoLabel")}
              openLabel={t("videoOpen")}
              closeLabel={t("videoClose")}
              youtubeLabel={t("videoSourceYoutube")}
              bilibiliLabel={t("videoSourceBilibili")}
              fallbackHint={t("videoFallbackHint")}
              defaultSource={defaultVideoSource}
            />

            <div className="mt-6 flex flex-col items-center text-center">
              <HeroMobileCta
                defaultLabel={t("mobileBadge")}
                defaultHref="#faq-mobile"
                iosLabel={t("mobileBadgeIOS")}
                iosHref={IOS_APP_STORE_URL}
                androidLabel={t("mobileBadgeAndroid")}
                androidUrl={getAndroidPrimaryDownloadUrl(androidRelease)}
              />

              <GlassLinkButton
                href={getTryHref(locale)}
                prefetch={false}
                material="clear"
                size="lg"
                tint={0.14}
                className="mb-5 w-full text-white"
              >
                {t("tryCta")}
              </GlassLinkButton>

              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[12px] text-white/65">
                <a
                  href="https://github.com/UniClipboard/UniClipboard"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.14] bg-white/[0.06] px-2.5 py-1 font-medium text-white"
                >
                  <Github className="size-3.5" strokeWidth={1.8} />
                  <Star className="size-3 fill-amber-400 text-amber-400" />
                  <span className="tabular-nums">{formattedStars}</span>
                  <span className="text-white/55">{t("starsSuffix")}</span>
                </a>
                <span className="inline-flex items-center gap-1">
                  <Cpu className="size-3.5 text-[#2997ff]" />
                  <span>{t("free")}</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Lock className="size-3.5 text-emerald-400" />
                  <span>{t("e2e")}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
