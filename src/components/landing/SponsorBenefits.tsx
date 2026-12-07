import {
  BadgeCheck,
  Handshake,
  type LucideIcon,
  MessageCircle,
  Rocket,
  Sparkles,
  Vote,
} from "lucide-react";
import { getTranslations } from "next-intl/server";

import {
  AnimateIn,
  StaggerChild,
  StaggerIn,
} from "@/components/landing/AnimateIn";

/** The two headline perks get oversized "featured" accent tiles; the rest sit in a 4-up bento row. */
const FEATURED: {
  key: string;
  index: string;
  Icon: LucideIcon;
  tone: "amber" | "blue";
}[] = [
  { key: "b1", index: "01", Icon: Sparkles, tone: "amber" },
  { key: "b2", index: "02", Icon: Rocket, tone: "blue" },
];

const REST: { key: string; index: string; Icon: LucideIcon }[] = [
  { key: "b3", index: "03", Icon: Vote },
  { key: "b4", index: "04", Icon: MessageCircle },
  { key: "b5", index: "05", Icon: BadgeCheck },
  { key: "b6", index: "06", Icon: Handshake },
];

export async function SponsorBenefits() {
  const t = await getTranslations("landing.sponsor.benefits");

  return (
    <section className="bg-[var(--bento-canvas)] py-12 md:py-20">
      <div className="landing-shell">
        <div className="mb-10 max-w-[700px] md:mb-12">
          <AnimateIn variant="fade-in" duration={0.45}>
            <p className="text-[13px] font-semibold tracking-[0.04em] text-[#0071e3] uppercase dark:text-[#2997ff]">
              {t("eyebrow")}
            </p>
          </AnimateIn>
          <AnimateIn delay={0.05} duration={0.55}>
            <h2
              className="mt-2.5 text-[#1d1d1f] dark:text-[#f5f5f7]"
              style={{
                fontSize: "clamp(1.85rem, 4vw, 2.75rem)",
                fontWeight: 600,
                letterSpacing: "-0.034em",
                lineHeight: 1.09,
                textWrap: "balance",
              }}
            >
              {t("title")}
            </h2>
          </AnimateIn>
          <AnimateIn delay={0.1} duration={0.5}>
            <p className="mt-3.5 text-[15.5px] leading-[1.6] text-[#6e6e73] md:text-[16.5px] dark:text-[#a1a1a6]">
              {t("subtitle")}
            </p>
          </AnimateIn>
        </div>

        <StaggerIn
          stagger={0.06}
          className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-2"
        >
          {/* Two headline perks — elevated Bento Accent tiles */}
          {FEATURED.map(({ key, index, Icon, tone }) => (
            <StaggerChild key={key}>
              <div className="bento-tile-accent group relative flex h-full flex-col gap-6 overflow-hidden p-7 md:p-9">
                <div
                  aria-hidden
                  className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full opacity-70 transition-opacity duration-500 group-hover:opacity-100"
                  style={{
                    background:
                      tone === "amber"
                        ? "radial-gradient(circle, rgba(245, 184, 76, 0.2), transparent 70%)"
                        : "radial-gradient(circle, rgba(41, 151, 255, 0.18), transparent 70%)",
                  }}
                />

                <div className="relative flex items-center justify-between gap-3">
                  <span
                    className={
                      tone === "amber"
                        ? "inline-flex size-12 items-center justify-center rounded-2xl bg-amber-500/12 text-amber-600 dark:bg-amber-400/15 dark:text-amber-300"
                        : "inline-flex size-12 items-center justify-center rounded-2xl bg-[#0071e3]/12 text-[#0071e3] dark:bg-[#2997ff]/15 dark:text-[#2997ff]"
                    }
                  >
                    <Icon className="size-6" strokeWidth={1.75} />
                  </span>
                  <span className="font-mono text-[12px] font-semibold tracking-[0.06em] text-[#86868b] tabular-nums">
                    {index}
                  </span>
                </div>

                <div className="relative">
                  <h3
                    className="text-[#1d1d1f] dark:text-[#f5f5f7]"
                    style={{
                      fontSize: "clamp(1.2rem, 1.9vw, 1.45rem)",
                      fontWeight: 600,
                      letterSpacing: "-0.025em",
                      lineHeight: 1.24,
                    }}
                  >
                    {t(`items.${key}.title`)}
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-[1.6] text-[#6e6e73] dark:text-[#a1a1a6]">
                    {t(`items.${key}.desc`)}
                  </p>
                </div>
              </div>
            </StaggerChild>
          ))}

          {/* Remaining perks — four-up Bento tiles */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:col-span-2 lg:grid-cols-4">
            {REST.map(({ key, index, Icon }) => (
              <StaggerChild key={key}>
                <div className="bento-tile flex h-full flex-col gap-6 p-6 md:p-7">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex size-10 flex-none items-center justify-center rounded-2xl bg-[#0071e3]/10 text-[#0071e3] dark:bg-[#2997ff]/15 dark:text-[#2997ff]">
                      <Icon className="size-[19px]" strokeWidth={1.75} />
                    </span>
                    <span className="font-mono text-[11.5px] font-semibold tracking-[0.06em] text-[#86868b] tabular-nums">
                      {index}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-[16px] leading-[1.3] font-semibold tracking-[-0.02em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                      {t(`items.${key}.title`)}
                    </h3>
                    <p className="mt-2 text-[14px] leading-[1.6] text-[#6e6e73] dark:text-[#a1a1a6]">
                      {t(`items.${key}.desc`)}
                    </p>
                  </div>
                </div>
              </StaggerChild>
            ))}
          </div>
        </StaggerIn>
      </div>
    </section>
  );
}
