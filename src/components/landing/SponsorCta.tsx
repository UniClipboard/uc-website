import { ArrowUp, ArrowUpRight, Github, QrCode } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { AnimateIn } from "@/components/landing/AnimateIn";
import { BrandLogo } from "@/components/landing/BrandLogo";
import { GlassLinkButton } from "@/components/landing/GlassLinkButton";
import {
  GITHUB_REPO_URL,
  hasDirectQrSponsor,
  SPONSOR_CONTACT_EMAIL,
  SPONSOR_PAY_ANCHOR,
  sponsorChannels,
} from "@/lib/sponsors";

export async function SponsorCta() {
  const t = await getTranslations("landing.sponsor.cta");
  const locale = await getLocale();
  const hasQr = hasDirectQrSponsor(locale);
  const channels = sponsorChannels(locale);
  const sponsorMailHref = `mailto:${SPONSOR_CONTACT_EMAIL}?subject=${encodeURIComponent(
    t("claimMailSubject"),
  )}&body=${encodeURIComponent(t("claimMailBody"))}`;

  return (
    <section className="bg-[var(--bento-canvas)] pt-8 pb-[72px] md:pt-12 md:pb-[104px]">
      <div className="landing-shell">
        <div className="relative isolate overflow-hidden rounded-[32px] border border-white/10 bg-[#09090c] text-[#f5f5f7] shadow-[0_32px_80px_-24px_rgba(0,0,0,0.45)] md:rounded-[40px]">
          {/* Warm amber/gold + midnight sapphire radial glow for Liquid Glass buttons */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              background:
                "radial-gradient(65% 70% at 50% 10%, rgba(245, 184, 76, 0.22) 0%, rgba(41, 151, 255, 0.16) 46%, transparent 78%), radial-gradient(45% 50% at 18% 82%, rgba(41, 151, 255, 0.16) 0%, transparent 70%)",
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

          <div className="relative px-6 py-[72px] md:px-12 md:py-[108px]">
            <div className="mx-auto flex max-w-[780px] flex-col items-center text-center">
              <AnimateIn variant="fade-in" duration={0.45}>
                <div className="mb-7 inline-flex size-16 items-center justify-center rounded-[20px] border border-white/15 bg-white/95 text-[#050507] shadow-[0_20px_50px_-12px_rgba(245,184,76,0.35)]">
                  <BrandLogo size={38} variant="glyph" />
                </div>
              </AnimateIn>

              <AnimateIn delay={0.06} duration={0.6}>
                <h2
                  className="mb-5 text-[#f5f5f7]"
                  style={{
                    fontSize: "clamp(2rem, 4.8vw, 3.35rem)",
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
                    fontSize: "clamp(1rem, 1.55vw, 1.16rem)",
                    lineHeight: 1.58,
                    maxWidth: 560,
                    textWrap: "pretty",
                  }}
                >
                  {t("subtitle")}
                </p>
              </AnimateIn>

              <AnimateIn delay={0.18} duration={0.55}>
                <div className="flex w-full max-w-xs flex-col items-stretch justify-center gap-3 sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                  {hasQr ? (
                    <>
                      <GlassLinkButton
                        href={SPONSOR_PAY_ANCHOR}
                        material="tinted"
                        size="lg"
                        icon={<QrCode className="size-4" strokeWidth={2} />}
                        iconPosition="start"
                        className="w-full justify-center bg-[#0071e3] text-white sm:w-auto"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <span>{t("primary")}</span>
                          <ArrowUp className="size-4" aria-hidden />
                        </span>
                      </GlassLinkButton>
                      {channels.map((channel) => (
                        <GlassLinkButton
                          key={channel.id}
                          href={channel.href}
                          external
                          material="clear"
                          size="lg"
                          tint={0.14}
                          icon={<ArrowUpRight className="size-4" />}
                          iconPosition="end"
                          className="w-full justify-center text-white sm:w-auto"
                        >
                          {channel.label}
                        </GlassLinkButton>
                      ))}
                    </>
                  ) : (
                    channels.map((channel, i) =>
                      i === 0 ? (
                        <GlassLinkButton
                          key={channel.id}
                          href={channel.href}
                          external
                          material="tinted"
                          size="lg"
                          icon={<ArrowUpRight className="size-4" />}
                          iconPosition="end"
                          className="w-full justify-center bg-[#0071e3] text-white sm:w-auto"
                        >
                          {t("primary")}
                        </GlassLinkButton>
                      ) : (
                        <GlassLinkButton
                          key={channel.id}
                          href={channel.href}
                          external
                          material="clear"
                          size="lg"
                          tint={0.14}
                          icon={<ArrowUpRight className="size-4" />}
                          iconPosition="end"
                          className="w-full justify-center text-white sm:w-auto"
                        >
                          {channel.label}
                        </GlassLinkButton>
                      ),
                    )
                  )}
                  <GlassLinkButton
                    href={GITHUB_REPO_URL}
                    external
                    material="clear"
                    size="lg"
                    tint={0.14}
                    icon={<Github className="size-4" strokeWidth={2} />}
                    iconPosition="start"
                    className="w-full justify-center text-white sm:w-auto"
                  >
                    {t("secondary")}
                  </GlassLinkButton>
                </div>
              </AnimateIn>

              <AnimateIn delay={0.24} duration={0.5}>
                <div className="mt-9 flex flex-col items-center gap-3">
                  <p className="inline-flex items-center rounded-full border border-white/12 bg-white/[0.06] px-4 py-1.5 font-mono text-[11.5px] tracking-[0.03em] text-white/70 backdrop-blur-md">
                    {t("note")}
                  </p>
                  <p className="max-w-[600px] text-[12.5px] leading-relaxed text-white/50">
                    {t("claimNoteBefore")}{" "}
                    <a
                      href={sponsorMailHref}
                      className="text-white/80 underline underline-offset-4 transition-colors hover:text-white"
                    >
                      mkdir700@gmail.com
                    </a>{" "}
                    {t("claimNoteAfter")}
                  </p>
                </div>
              </AnimateIn>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
