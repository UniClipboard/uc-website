import { ArrowLeft, Download } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { BrandLogo } from "@/components/landing/BrandLogo";
import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";
import { Link } from "@/i18n/intent-link";

export default async function NotFound() {
  const t = await getTranslations("errors");
  const tNav = await getTranslations("landing.navigation");

  return (
    <div className="apple-surface flex min-h-screen flex-col bg-[var(--bento-canvas)] text-[var(--apple-ink)]">
      <Navigation />
      <main className="flex flex-1 items-center pt-[104px] pb-16 md:pt-[120px] md:pb-24">
        <div className="landing-shell">
          <div className="relative isolate mx-auto max-w-[780px] overflow-hidden rounded-[32px] border border-white/[0.1] bg-[#07070a] px-6 py-16 text-center text-[#f5f5f7] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.55)] md:rounded-[40px] md:px-14 md:py-20">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-20"
              style={{
                background:
                  "radial-gradient(65% 58% at 50% 0%, rgba(41, 151, 255, 0.28) 0%, rgba(99, 102, 241, 0.12) 46%, transparent 78%)",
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

            <div className="mx-auto mb-6 inline-flex size-16 items-center justify-center rounded-[20px] border border-white/15 bg-white/95 text-[#050507] shadow-[0_20px_50px_-12px_rgba(41,151,255,0.45)]">
              <BrandLogo size={36} variant="glyph" blink />
            </div>

            <p className="mb-3 font-mono text-[12px] font-semibold tracking-[0.14em] text-[#2997ff] uppercase">
              404 · Not Found
            </p>
            <h1
              className="text-white"
              style={{
                fontSize: "clamp(2rem, 4.8vw, 3.25rem)",
                fontWeight: 600,
                letterSpacing: "-0.036em",
                lineHeight: 1.08,
                textWrap: "balance",
              }}
            >
              {t("notFound")}
            </h1>
            <p className="mx-auto mt-4 max-w-[480px] text-[15.5px] leading-[1.6] text-white/70">
              {t("unavailable")}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#0071e3] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#0077ed]"
              >
                <ArrowLeft className="size-4" aria-hidden />
                {t("home")}
              </Link>
              <Link
                href="/download"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 px-6 text-[15px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/15"
              >
                <Download className="size-4" aria-hidden />
                {tNav("download")}
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
