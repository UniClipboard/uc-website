import { ArrowRight, ArrowUpRight, Download } from "lucide-react";
import { getTranslations } from "next-intl/server";

import type { StableReleaseViewModel } from "@/lib/release-feed/normalize-release";

import { AnimateIn } from "./AnimateIn";
import { BrandLogo } from "./BrandLogo";
import { GlassLinkButton } from "./GlassLinkButton";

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
    <section
      id="get-started"
      className="bg-[var(--bento-canvas)] pt-[40px] pb-[72px] md:pt-[56px] md:pb-[104px]"
    >
      <div className="landing-shell">
        <div className="relative isolate overflow-hidden rounded-[32px] border border-white/10 bg-[#09090c] text-[#f5f5f7] shadow-[0_32px_80px_-24px_rgba(0,0,0,0.45)] md:rounded-[40px]">
          {/* Luminous midnight sapphire radial glow for Liquid Glass buttons */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              background:
                "radial-gradient(65% 70% at 50% 15%, rgba(41, 151, 255, 0.28) 0%, rgba(99, 102, 241, 0.12) 45%, transparent 78%), radial-gradient(45% 50% at 20% 80%, rgba(56, 189, 248, 0.14) 0%, transparent 70%)",
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.055) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
              maskImage:
                "radial-gradient(ellipse 75% 65% at 50% 50%, black 20%, transparent 80%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 75% 65% at 50% 50%, black 20%, transparent 80%)",
            }}
          />

          <div className="relative px-6 py-[76px] md:px-12 md:py-[112px]">
            <div className="mx-auto flex max-w-[780px] flex-col items-center text-center">
              <AnimateIn variant="fade-in" duration={0.45}>
                <div className="mb-7 inline-flex size-16 items-center justify-center rounded-[20px] border border-white/15 bg-white/95 text-[#050507] shadow-[0_20px_50px_-12px_rgba(41,151,255,0.45)]">
                  <BrandLogo size={38} variant="glyph" />
                </div>
              </AnimateIn>

              <AnimateIn delay={0.06} duration={0.6}>
                <h2
                  className="mb-5 text-[#f5f5f7]"
                  style={{
                    fontSize: "clamp(2.1rem, 4.8vw, 3.5rem)",
                    fontWeight: 600,
                    letterSpacing: "-0.036em",
                    lineHeight: 1.08,
                    textWrap: "balance",
                  }}
                >
                  {t("title")}
                </h2>
              </AnimateIn>

              <AnimateIn delay={0.12} duration={0.5}>
                <p
                  className="mb-9 text-[#a1a1a6]"
                  style={{
                    fontSize: "clamp(1rem, 1.55vw, 1.18rem)",
                    lineHeight: 1.55,
                    maxWidth: 560,
                    textWrap: "pretty",
                  }}
                >
                  {t("subtitle")}
                </p>
              </AnimateIn>

              <AnimateIn delay={0.18} duration={0.55}>
                <div className="flex flex-wrap items-center justify-center gap-4">
                  <GlassLinkButton
                    href="/download"
                    material="tinted"
                    size="lg"
                    icon={<Download className="size-4" strokeWidth={2} />}
                    iconPosition="start"
                    className="bg-[#0071e3] text-white"
                  >
                    <span className="inline-flex items-center gap-2">
                      <span>{t("primary")}</span>
                      <ArrowRight className="size-4" />
                    </span>
                  </GlassLinkButton>

                  <GlassLinkButton
                    href="https://github.com/UniClipboard/UniClipboard"
                    external
                    material="clear"
                    size="lg"
                    tint={0.14}
                    icon={<ArrowUpRight className="size-4" />}
                    iconPosition="end"
                    className="text-white"
                  >
                    {t("secondary")}
                  </GlassLinkButton>
                </div>
              </AnimateIn>

              <AnimateIn delay={0.24} duration={0.5}>
                <p className="mt-9 inline-flex items-center rounded-full border border-white/12 bg-white/[0.06] px-4 py-1.5 text-[12px] font-medium text-white/70 backdrop-blur-md">
                  {versionLine}
                </p>
              </AnimateIn>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
