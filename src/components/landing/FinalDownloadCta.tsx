import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import type { StableReleaseViewModel } from "@/lib/release-feed/normalize-release";

import { AnimateIn } from "./AnimateIn";
import { BrandLogo } from "./BrandLogo";
import { PixelArrowRight, PixelArrowUpRight, PixelDownload } from "./PixelArt";

type FinalDownloadCtaProps = {
  release: StableReleaseViewModel;
};

export async function FinalDownloadCta({ release }: FinalDownloadCtaProps) {
  const t = await getTranslations("landing.finalCta");

  const versionLine =
    release.status === "ok" && release.version
      ? `${t("versionPrefix")} v${release.version} · ${t("platformsLine")}`
      : t("platformsLine");

  return (
    <section id="get-started" className="relative overflow-hidden">
      {/* 3-step 1-bit Bayer dither transition into the dark CTA band */}
      <div aria-hidden className="w-full">
        <div className="pixel-dither-sparse w-full" />
        <div className="pixel-dither-bar bg-background w-full" />
        <div className="pixel-dither-dense w-full" />
      </div>
      <div
        className="relative overflow-hidden"
        style={{
          background: "#0A0A0B",
          color: "#FAFAFA",
        }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(rgba(250,250,250,0.13) 1.25px, transparent 1.25px)",
            backgroundSize: "14px 14px",
            maskImage:
              "radial-gradient(ellipse 85% 75% at 50% 45%, black 25%, transparent 85%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 85% 75% at 50% 45%, black 25%, transparent 85%)",
          }}
        />
        <div className="landing-shell relative py-[84px] md:py-[124px]">
          <div className="mx-auto flex max-w-[760px] flex-col items-center text-center">
            <AnimateIn variant="fade-in" duration={0.45}>
              <div
                className="mb-8 inline-flex size-14 items-center justify-center"
                style={{
                  background: "#FAFAFA",
                  color: "#0A0A0B",
                  boxShadow:
                    "0 -2px 0 0 #FAFAFA, 0 2px 0 0 #FAFAFA, -2px 0 0 0 #FAFAFA, 2px 0 0 0 #FAFAFA, 0 4px 0 0 rgba(250,250,250,0.3)",
                }}
              >
                <BrandLogo size={38} variant="glyph" blink />
              </div>
            </AnimateIn>
            <AnimateIn delay={0.06} duration={0.6}>
              <h2
                className="mb-4"
                style={{
                  fontSize: "clamp(1.9rem, 4.6vw, 3rem)",
                  fontWeight: 400,
                  letterSpacing: "-0.01em",
                  lineHeight: 1.18,
                  textWrap: "balance",
                  color: "#FAFAFA",
                }}
              >
                {t("title")}
              </h2>
            </AnimateIn>
            <AnimateIn delay={0.12} duration={0.5}>
              <p
                className="mb-9"
                style={{
                  fontSize: 15.5,
                  lineHeight: 1.75,
                  maxWidth: 560,
                  color: "rgba(250,250,250,0.72)",
                }}
              >
                {t("subtitle")}
              </p>
            </AnimateIn>
            <AnimateIn delay={0.18} duration={0.55}>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/download"
                  className="pixel-btn-light group inline-flex items-center gap-2.5 px-6 py-3"
                  style={{
                    fontSize: 14.5,
                  }}
                >
                  <PixelDownload size={14} />
                  <span>{t("primary")}</span>
                  <PixelArrowRight size={13} />
                </Link>
                <a
                  href="https://github.com/UniClipboard/UniClipboard"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pixel-btn-dark-outline inline-flex items-center gap-2.5 px-6 py-3"
                  style={{
                    fontSize: 14.5,
                  }}
                >
                  <span>{t("secondary")}</span>
                  <PixelArrowUpRight size={13} />
                </a>
              </div>
            </AnimateIn>
            <AnimateIn delay={0.24} duration={0.5}>
              <p
                className="font-pixel mt-9 inline-block border border-white/25 px-3 py-1"
                style={{
                  fontSize: 10.5,
                  letterSpacing: "0.08em",
                  color: "rgba(250,250,250,0.65)",
                }}
              >
                {versionLine}
              </p>
            </AnimateIn>
          </div>
        </div>
      </div>
    </section>
  );
}
