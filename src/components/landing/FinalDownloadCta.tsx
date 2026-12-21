import { ArrowUpRight, Download } from "lucide-react";
import { getTranslations } from "next-intl/server";

import type { StableReleaseViewModel } from "@/lib/release-feed/normalize-release";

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
        <div className="relative isolate overflow-hidden rounded-[28px] bg-[#0d182d] text-[#f5f5f7] md:rounded-[36px]">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle,#98bcff40_1px,transparent_1.2px)] [mask-image:linear-gradient(to_right,black,transparent_35%,transparent_65%,black)] bg-size-[18px_18px]"
          />
          <div className="relative px-5 py-14 md:px-12 md:py-20">
            <div className="mx-auto flex max-w-[780px] flex-col items-center text-center">
              <div className="mb-7 inline-flex size-16 items-center justify-center rounded-[20px] border border-white/15 bg-white/95 text-[#050507] shadow-[0_20px_50px_-12px_rgba(41,151,255,0.45)]">
                <BrandLogo size={38} variant="glyph" />
              </div>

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

              <div className="flex w-full flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <GlassLinkButton
                  href="/download"
                  material="tinted"
                  size="lg"
                  icon={<Download className="size-4" strokeWidth={2} />}
                  iconPosition="start"
                  className="max-w-full bg-[#006bd6] whitespace-normal! text-white"
                >
                  {t("primary")}
                </GlassLinkButton>

                <GlassLinkButton
                  href="https://github.com/UniClipboard/UniClipboard"
                  external
                  material="clear"
                  size="lg"
                  tint={0.14}
                  icon={<ArrowUpRight className="size-4" />}
                  iconPosition="end"
                  className="max-w-full whitespace-normal! text-white"
                >
                  {t("secondary")}
                </GlassLinkButton>
              </div>

              <p className="mt-7 text-[13px] font-medium text-white/70">
                {versionLine}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
