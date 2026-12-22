import { ArrowDown, ArrowUpRight, Github, Heart, Sparkles } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { GlassLinkButton } from "@/components/landing/GlassLinkButton";
import { Monogram } from "@/components/landing/Monogram";
import {
  GITHUB_REPO_URL,
  nextSponsorMilestone,
  SPONSOR_MILESTONE_MIN,
  sponsorPrimaryCtaTarget,
} from "@/lib/sponsors";
import { getPublicSponsors } from "@/lib/sponsors-store";

export async function SponsorHero() {
  const t = await getTranslations("landing.sponsor.hero");
  const sponsors = await getPublicSponsors();
  const locale = await getLocale();
  const primary = sponsorPrimaryCtaTarget(locale);
  const count = sponsors.length;
  const preview = sponsors.slice(0, 6);

  // Once enough people have chipped in, a progress bar toward the next milestone
  // is more motivating than a plain count. Until then, keep the avatar cluster.
  const showMilestone = count >= SPONSOR_MILESTONE_MIN;
  const target = nextSponsorMilestone(count);
  const pct = Math.min(100, Math.round((count / target) * 100));

  const avatars = (
    <span className="flex items-center -space-x-2.5">
      {preview.map((s) =>
        s.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={s.id}
            src={s.avatar}
            alt=""
            width={30}
            height={30}
            className="size-[30px] rounded-full object-cover ring-2 ring-[#07070a]"
          />
        ) : (
          <Monogram
            key={s.id}
            name={s.name}
            size={30}
            className="ring-2 ring-[#07070a]"
          />
        ),
      )}
    </span>
  );

  return (
    <section className="pt-[88px] pb-8 md:pt-[96px] md:pb-12">
      <div className="landing-shell">
        {/* Obsidian Keynote Hero Frame (above-the-fold SSR-visible, no AnimateIn) */}
        <div className="relative isolate overflow-hidden rounded-[32px] border border-white/[0.1] bg-[#07070a] px-6 pt-12 pb-12 text-[#f5f5f7] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.55)] md:px-12 md:pt-16 md:pb-16 lg:rounded-[40px] lg:px-16">
          {/* Warm amber/gold + sapphire radial aura for sponsor prestige */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-20"
            style={{
              background:
                "radial-gradient(60% 56% at 50% 0%, rgba(245, 184, 76, 0.24) 0%, rgba(217, 155, 58, 0.08) 42%, transparent 76%), radial-gradient(46% 48% at 14% 78%, rgba(41, 151, 255, 0.22) 0%, transparent 72%), radial-gradient(42% 44% at 88% 76%, rgba(251, 191, 36, 0.12) 0%, transparent 70%)",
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
                "radial-gradient(ellipse 75% 65% at 50% 30%, black 18%, transparent 82%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 75% 65% at 50% 30%, black 18%, transparent 82%)",
            }}
          />

          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-400/[0.08] px-3.5 py-1.5 text-[12px] font-semibold tracking-[0.06em] text-amber-200 uppercase backdrop-blur-md">
              <Sparkles className="size-3.5 text-amber-300" aria-hidden />
              <span>{t("eyebrow")}</span>
            </div>

            <h1
              className="mx-auto max-w-3xl text-white"
              style={{
                fontSize: "clamp(2.25rem, 5.2vw, 3.85rem)",
                fontWeight: 600,
                letterSpacing: "-0.038em",
                lineHeight: 1.06,
                textWrap: "balance",
              }}
            >
              {t("title")}{" "}
              <span className="text-white/55">{t("titleLine2")}</span>
            </h1>

            {/* The full pitch is too long for a phone screen — swap in a short
                version below `sm` instead of clamping mid-sentence. */}
            <p
              className="mx-auto mt-5 max-w-2xl text-white/70 sm:hidden"
              style={{
                fontSize: "1rem",
                lineHeight: 1.55,
                textWrap: "pretty",
              }}
            >
              {t("descriptionShort")}
            </p>
            <p
              className="mx-auto mt-5 hidden max-w-2xl text-white/70 sm:block"
              style={{
                fontSize: "clamp(1.02rem, 1.5vw, 1.18rem)",
                lineHeight: 1.58,
                textWrap: "pretty",
              }}
            >
              {t("description")}
            </p>

            <div className="mt-9 flex w-full max-w-xs flex-col items-stretch justify-center gap-3 sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              {primary && (
                <GlassLinkButton
                  href={primary.href}
                  external={primary.external}
                  material="tinted"
                  size="lg"
                  icon={<Heart className="size-4" strokeWidth={2} />}
                  iconPosition="start"
                  className="w-full justify-center bg-[#0071e3] text-white sm:w-auto"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <span>{t("primaryCta")}</span>
                    {primary.external ? (
                      <ArrowUpRight className="size-4" aria-hidden />
                    ) : (
                      <ArrowDown className="size-4" aria-hidden />
                    )}
                  </span>
                </GlassLinkButton>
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
                {t("secondaryCta")}
              </GlassLinkButton>
            </div>

            {count > 0 && (
              <div className="mt-10 flex w-full justify-center">
                {showMilestone ? (
                  <div className="w-full max-w-md rounded-[22px] border border-white/[0.1] bg-white/[0.04] p-4 backdrop-blur-md">
                    <div className="flex items-center justify-between gap-3 text-[13px]">
                      <span className="flex items-center gap-2.5">
                        {avatars}
                        <span className="font-medium text-white/85">
                          {t("count", { count })}
                        </span>
                      </span>
                      <span className="font-mono text-[12px] text-amber-200/80">
                        {t("milestoneTarget", {
                          target: new Intl.NumberFormat(locale).format(target),
                        })}
                      </span>
                    </div>
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.1]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#f5c469] via-[#fbbf24] to-[#2997ff] transition-[width] duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-3 rounded-full border border-white/[0.12] bg-white/[0.06] py-2 ps-2.5 pe-5 text-[13.5px] text-white/80 backdrop-blur-md">
                    {avatars}
                    <span>{t("count", { count })}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
