import { ArrowUpRight, Download } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/intent-link";

import { BrandLogo } from "./BrandLogo";

type FinalDownloadCtaProps = {
  version: string | null;
};

export async function FinalDownloadCta({ version }: FinalDownloadCtaProps) {
  const t = await getTranslations("landing.finalCta");

  const versionLine = version
    ? `${t("versionPrefix")} v${version} · ${t("platformsLine")}`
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
                  lineHeight: 1.16,
                  textWrap: "balance",
                }}
              >
                {t("title")
                  .split("\n")
                  .map((part) => (
                    <span className="inline-block" key={part}>
                      {part}
                    </span>
                  ))}
              </h2>

              <p
                className="mb-9 text-[#a1a1a6]"
                style={{
                  fontSize: "clamp(1rem, 1.55vw, 1.18rem)",
                  lineHeight: 1.55,
                  maxWidth: 560,
                  textWrap: "balance",
                }}
              >
                {t("subtitle")}
              </p>

              <div className="flex w-full flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  href="/download"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#0064cc] px-6 py-3 font-semibold text-white transition-colors hover:bg-[#0056b3]"
                >
                  <Download aria-hidden className="size-[18px] shrink-0" />
                  {t("primary")}
                </Link>

                <a
                  href="https://github.com/UniClipboard/UniClipboard"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/30 bg-white/5 px-6 py-3 font-semibold text-white transition-colors hover:bg-white/15"
                >
                  {t("secondary")}
                  <ArrowUpRight
                    aria-hidden
                    className="size-4 shrink-0 rtl:-rotate-90"
                  />
                </a>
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
