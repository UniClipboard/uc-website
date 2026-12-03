import { getLocale, getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import {
  getAndroidPrimaryDownloadUrl,
  getAndroidRelease,
  IOS_APP_STORE_URL,
} from "@/lib/mobile-releases";
import { getTryHref } from "@/lib/try-site";

import { HeroDownloadCta } from "./HeroDownloadCta";
import { HeroTrustBar } from "./HeroTrustBar";
import { HeroVideo } from "./HeroVideo";
import type { HeroVideoSource } from "./HeroVideoModal";
import { HeroMobileCta } from "./mobile/HeroMobileCta";
import { HeroVideoMobile } from "./mobile/HeroVideoMobile";
import { PixelCatScene } from "./PixelCatScene";

const PLATFORM_PILLS = [
  "macOS",
  "Windows",
  "Linux",
  "iOS",
  "Android",
  "CLI",
] as const;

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
    secondaryHow: t("secondaryCta"),
    otherPlatforms: tDl("ctaOtherPlatforms"),
    tryOnline: t("tryCta"),
  };

  const trustLabels = {
    starsSuffix: t("starsSuffix"),
    starsFallback: t("starsFallback"),
    free: t("free"),
    e2e: t("e2e"),
  };

  return (
    <section
      id="top"
      className="border-border relative isolate overflow-hidden border-b border-dashed"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: "var(--hero-spotlight)" }}
      />
      <div
        aria-hidden
        className="pixel-grid-bg pointer-events-none absolute inset-0 -z-10"
        style={{
          maskImage:
            "radial-gradient(ellipse 85% 65% at 50% 22%, black 25%, transparent 82%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 85% 65% at 50% 22%, black 25%, transparent 82%)",
        }}
      />

      {/* Desktop / tablet */}
      <div className="hidden pt-[116px] pb-[112px] md:block lg:pt-[132px] lg:pb-[128px]">
        <div className="landing-shell">
          <div className="mx-auto mb-14 flex max-w-[840px] flex-col items-center text-center">
            {/* Playdate-style pixel-cat sync mini scene */}
            <div className="mb-6">
              <PixelCatScene />
            </div>

            <p className="landing-kicker mb-5">{t("eyebrow")}</p>

            <h1
              className="text-foreground mb-5"
              style={{
                fontSize: "clamp(2.5rem, 6.2vw, 4.25rem)",
                lineHeight: 1.15,
                fontWeight: 400,
                letterSpacing: "-0.01em",
                textWrap: "balance",
              }}
            >
              {t("title")}
              <span style={{ color: "var(--muted2)" }}> {t("titleLine2")}</span>
            </h1>

            {/* 6-platform pixel strip */}
            <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
              {PLATFORM_PILLS.map((p) => (
                <span
                  key={p}
                  className="pixel-box-soft bg-card text-foreground font-pixel px-2.5 py-1 text-[10px] tracking-[0.06em]"
                >
                  {p}
                </span>
              ))}
            </div>

            <p
              className="text-muted-foreground mx-auto mb-8"
              style={{
                fontSize: "clamp(0.95rem, 1.4vw, 1.075rem)",
                lineHeight: 1.75,
                maxWidth: 660,
                textWrap: "pretty",
              }}
            >
              {t("description")}
            </p>

            <div className="mb-7">
              <HeroDownloadCta labels={downloadLabels} />
            </div>

            <HeroTrustBar stars={stars} labels={trustLabels} />
          </div>

          <div className="relative mx-auto" style={{ maxWidth: 1060 }}>
            <HeroVideo
              playLabel={t("videoPlay")}
              videoLabel={t("videoLabel")}
              openLabel={t("videoOpen")}
              closeLabel={t("videoClose")}
              youtubeLabel={t("videoSourceYoutube")}
              bilibiliLabel={t("videoSourceBilibili")}
              fallbackHint={t("videoFallbackHint")}
              defaultSource={defaultVideoSource}
            />
          </div>
        </div>
      </div>

      {/* Mobile */}
      <div className="pt-[92px] pb-[76px] md:hidden">
        <div className="landing-shell">
          <div className="flex flex-col items-center text-center">
            <div className="mb-5">
              <PixelCatScene />
            </div>

            <h1
              className="text-foreground mb-5"
              style={{
                fontSize: "clamp(1.85rem, 8.2vw, 2.5rem)",
                lineHeight: 1.2,
                fontWeight: 400,
                letterSpacing: "-0.01em",
                textWrap: "balance",
              }}
            >
              {t("title")}
              <span style={{ color: "var(--muted2)" }}> {t("titleLine2")}</span>
            </h1>

            <p
              className="text-muted-foreground mx-auto mb-7"
              style={{
                fontSize: 14.5,
                lineHeight: 1.75,
                maxWidth: 480,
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

          <div className="mt-8 flex flex-col items-center text-center">
            <HeroMobileCta
              defaultLabel={t("mobileBadge")}
              defaultHref="#faq-mobile"
              iosLabel={t("mobileBadgeIOS")}
              iosHref={IOS_APP_STORE_URL}
              androidLabel={t("mobileBadgeAndroid")}
              androidUrl={getAndroidPrimaryDownloadUrl(androidRelease)}
            />

            <Link
              href={getTryHref(locale)}
              prefetch={false}
              className="pixel-btn-secondary mb-6 flex w-full items-center justify-center px-5 py-3 text-[14.5px]"
            >
              {t("tryCta")}
            </Link>

            <HeroTrustBar stars={stars} labels={trustLabels} />
          </div>
        </div>
      </div>
    </section>
  );
}
