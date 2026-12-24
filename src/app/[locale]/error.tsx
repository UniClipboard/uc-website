"use client";

import { ArrowLeft, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";

import { BrandLogo } from "@/components/landing/BrandLogo";
import { Link } from "@/i18n/navigation";

export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = useTranslations("errors");

  return (
    <div className="apple-surface flex min-h-screen items-center bg-[var(--bento-canvas)] py-20 text-[var(--apple-ink)]">
      <main className="landing-shell">
        <div className="relative isolate mx-auto max-w-[740px] overflow-hidden rounded-[32px] border border-white/[0.1] bg-[#07070a] px-6 py-16 text-center text-[#f5f5f7] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.55)] md:rounded-[40px] md:px-14 md:py-20">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-20"
            style={{
              background:
                "radial-gradient(62% 55% at 50% 0%, rgba(239, 68, 68, 0.2) 0%, rgba(41, 151, 255, 0.14) 50%, transparent 80%)",
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
              maskImage:
                "radial-gradient(ellipse 75% 65% at 50% 40%, black 18%, transparent 80%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 75% 65% at 50% 40%, black 18%, transparent 80%)",
            }}
          />

          <div className="mx-auto mb-6 inline-flex size-16 items-center justify-center rounded-[20px] border border-white/15 bg-white/95 text-[#050507] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.45)]">
            <BrandLogo size={36} variant="glyph" blink />
          </div>

          <h1
            className="text-white"
            style={{
              fontSize: "clamp(1.9rem, 4.5vw, 3rem)",
              fontWeight: 600,
              letterSpacing: "-0.036em",
              lineHeight: 1.08,
              textWrap: "balance",
            }}
          >
            {t("title")}
          </h1>
          <p className="mx-auto mt-4 max-w-[480px] text-[15.5px] leading-[1.6] text-white/70">
            {t("description")}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0071e3] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#0077ed]"
            >
              <RotateCcw className="size-4" aria-hidden />
              {t("retry")}
            </button>
            <Link
              href="/"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-5 text-[14px] font-medium text-white backdrop-blur-md transition-colors hover:bg-white/[0.14]"
            >
              <ArrowLeft className="size-4" aria-hidden />
              <span>{t("home")}</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
