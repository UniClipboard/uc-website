import type { LucideIcon } from "lucide-react";
import {
  ArrowRightLeft,
  Cloud,
  Command,
  Cpu,
  FolderSync,
  Hash,
  Puzzle,
  ShieldCheck,
  Type,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { GlassCard } from "@/components/liquid-glass";

import { AnimateIn, StaggerChild, StaggerIn } from "./AnimateIn";
import { ExtendCliShowcase } from "./illustrations/ExtendCliShowcase";
import { QuickPanelShowcase } from "./illustrations/QuickPanelShowcase";
import { SyncTransferShowcase } from "./illustrations/SyncTransferShowcase";

type DetailTile = {
  icon: LucideIcon;
  key: string;
  span: string;
  variant?: "light" | "dark" | "accent";
  badge?: ReactNode;
};

function Keycap({ children }: { children: string }) {
  return (
    <kbd className="inline-flex h-6 min-w-6 items-center justify-center rounded-[7px] border border-[var(--bento-border)] bg-[var(--bento-tile-muted)] px-1.5 font-mono text-[11px] font-medium text-[#6e6e73] dark:text-[#a1a1a6]">
      {children}
    </kbd>
  );
}

const moreItems: DetailTile[] = [
  {
    icon: Command,
    key: "f1",
    span: "lg:col-span-5",
    variant: "light",
    badge: (
      <div className="flex items-center gap-1" aria-hidden>
        <Keycap>⌘</Keycap>
        <Keycap>⌃</Keycap>
        <Keycap>V</Keycap>
      </div>
    ),
  },
  {
    icon: FolderSync,
    key: "f4",
    span: "lg:col-span-4",
    variant: "light",
  },
  {
    icon: Hash,
    key: "f5",
    span: "lg:col-span-3",
    variant: "dark",
    badge: (
      <span className="rounded-full border border-white/12 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-[0.08em] text-[#2997ff] tabular-nums">
        482 913
      </span>
    ),
  },
  {
    icon: Puzzle,
    key: "f6",
    span: "lg:col-span-4",
    variant: "light",
  },
  {
    icon: Cpu,
    key: "f7",
    span: "lg:col-span-5",
    variant: "accent",
    badge: (
      <span className="rounded-full border border-[#0071e3]/20 bg-[#0071e3]/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#0071e3] dark:border-[#2997ff]/25 dark:bg-[#2997ff]/15 dark:text-[#2997ff]">
        Go · unicd
      </span>
    ),
  },
  {
    icon: Cloud,
    key: "f10",
    span: "lg:col-span-3",
    variant: "light",
  },
  {
    icon: Type,
    key: "f11",
    span: "lg:col-span-3",
    variant: "light",
    badge: (
      <div className="flex items-center gap-1" aria-hidden>
        <Keycap>⇧</Keycap>
        <Keycap>↵</Keycap>
      </div>
    ),
  },
  {
    icon: ShieldCheck,
    key: "f12",
    span: "lg:col-span-5",
    variant: "dark",
    badge: (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-400">
        <span aria-hidden className="size-1.5 rounded-full bg-emerald-400" />0
        logs
      </span>
    ),
  },
  {
    icon: ArrowRightLeft,
    key: "f13",
    span: "lg:col-span-4",
    variant: "light",
  },
];

function ShowcaseFrame({
  windowTitle,
  backdropClass,
  children,
  aspectClass = "min-h-[300px] sm:min-h-[330px]",
}: {
  windowTitle: string;
  backdropClass: string;
  children: ReactNode;
  aspectClass?: string;
}) {
  return (
    <div className="relative isolate flex h-full w-full items-center justify-center">
      <div
        aria-hidden
        className={`pointer-events-none absolute -inset-2 -z-10 rounded-[28px] bg-gradient-to-br ${backdropClass} blur-xl`}
      />
      <GlassCard
        tint={0.76}
        blur={6}
        className="relative flex h-full w-full flex-col overflow-hidden rounded-[22px]"
      >
        <div className="flex h-9 shrink-0 items-center justify-between border-b border-black/[0.06] px-3.5 dark:border-white/[0.08]">
          <div className="flex items-center gap-1.5" aria-hidden>
            <span className="size-2.5 rounded-full bg-[#ff5f57]/85" />
            <span className="size-2.5 rounded-full bg-[#febc2e]/85" />
            <span className="size-2.5 rounded-full bg-[#28c840]/85" />
          </div>
          <span className="text-[11px] font-medium text-[#6e6e73] dark:text-[#a1a1a6]">
            {windowTitle}
          </span>
          <span className="w-[38px]" aria-hidden />
        </div>
        <div className={`relative flex w-full flex-1 flex-col ${aspectClass}`}>
          {children}
        </div>
      </GlassCard>
    </div>
  );
}

function FeatureBullets({
  t,
  ns,
  compact = false,
}: {
  t: (k: string) => string;
  ns: "h1" | "h2" | "h3";
  compact?: boolean;
}) {
  return (
    <ul
      className={`flex list-none flex-col border-t border-[var(--bento-border)] p-0 ${
        compact ? "gap-3 pt-5" : "gap-3.5 pt-6"
      }`}
    >
      {[1, 2, 3].map((i) => (
        <li
          key={i}
          className="grid items-baseline gap-3"
          style={{ gridTemplateColumns: "24px 1fr" }}
        >
          <span className="inline-flex size-5 items-center justify-center rounded-full bg-black/[0.05] text-[10.5px] font-semibold text-[#6e6e73] tabular-nums dark:bg-white/[0.08] dark:text-[#a1a1a6]">
            {i}
          </span>
          <span className="leading-[1.52]">
            <span className="text-[14.5px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
              {t(`${ns}.b${i}Title`)}
            </span>
            <span className="ms-1.5 text-[14px] text-[#6e6e73] dark:text-[#a1a1a6]">
              {t(`${ns}.b${i}Desc`)}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export async function FeaturesSection() {
  const t = await getTranslations("landing.features");
  const tMore = await getTranslations("landing.features.more");

  return (
    <section
      id="features"
      className="bg-[var(--bento-canvas)] py-[64px] md:py-[96px]"
    >
      <div className="landing-shell">
        <div className="mb-10 max-w-[780px] md:mb-12">
          <AnimateIn variant="fade-in" duration={0.5}>
            <p className="text-[13px] font-semibold tracking-[0.04em] text-[#0071e3] uppercase dark:text-[#2997ff]">
              {t("eyebrow")}
            </p>
          </AnimateIn>
          <AnimateIn delay={0.06} duration={0.6}>
            <h2
              className="mt-2.5 text-[#1d1d1f] dark:text-[#f5f5f7]"
              style={{
                fontSize: "clamp(1.9rem, 4.2vw, 3.1rem)",
                fontWeight: 600,
                letterSpacing: "-0.035em",
                textWrap: "balance",
                lineHeight: 1.08,
              }}
            >
              {t("title")}
            </h2>
          </AnimateIn>
        </div>

        {/* Sculpted 12-Col Bento Feature Wall: Full-width split tile + Paired 7/5 tall tiles */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
          {/* Bento Showcase 1: Full-width Split Tile (h1 — Quick Panel) */}
          <AnimateIn duration={0.55} className="lg:col-span-12">
            <div className="bento-tile grid grid-cols-1 overflow-hidden lg:grid-cols-12">
              <div className="flex flex-col justify-between p-7 md:p-9 lg:col-span-5 lg:p-10">
                <div>
                  <p className="text-[12px] font-semibold tracking-[0.04em] text-[#0071e3] uppercase dark:text-[#2997ff]">
                    {t("h1.eyebrow")}
                  </p>
                  <h3
                    className="mt-2.5 mb-3.5 text-[#1d1d1f] dark:text-[#f5f5f7]"
                    style={{
                      fontSize: "clamp(1.55rem, 2.8vw, 2.15rem)",
                      fontWeight: 600,
                      letterSpacing: "-0.03em",
                      lineHeight: 1.12,
                      textWrap: "balance",
                    }}
                  >
                    {t("h1.title")}
                  </h3>
                  <p className="mb-6 text-[15.5px] leading-[1.58] text-[#6e6e73] dark:text-[#a1a1a6]">
                    {t("h1.lede")}
                  </p>
                </div>
                <FeatureBullets t={t} ns="h1" />
              </div>

              <div className="flex items-center border-t border-[var(--bento-border)] bg-[var(--bento-tile-muted)] p-5 md:p-7 lg:col-span-7 lg:border-s lg:border-t-0">
                <ShowcaseFrame
                  windowTitle="Quick Panel"
                  backdropClass="from-sky-400/20 via-blue-500/10 to-indigo-400/20 dark:from-sky-500/25 dark:via-blue-600/15 dark:to-indigo-500/25"
                  aspectClass="min-h-[340px] md:min-h-[380px]"
                >
                  <QuickPanelShowcase />
                </ShowcaseFrame>
              </div>
            </div>
          </AnimateIn>

          {/* Bento Showcase 2: Left Tall Tile (h2 — Sync & 6-Digit Pickup, 7 cols) */}
          <AnimateIn delay={0.05} duration={0.55} className="lg:col-span-7">
            <div className="bento-tile flex h-full flex-col overflow-hidden">
              <div className="border-b border-[var(--bento-border)] bg-[var(--bento-tile-muted)] p-5 md:p-6">
                <ShowcaseFrame
                  windowTitle="Sync & 6-Digit Pickup"
                  backdropClass="from-emerald-400/18 via-teal-400/10 to-sky-400/20 dark:from-emerald-500/20 dark:via-teal-500/15 dark:to-sky-500/25"
                  aspectClass="min-h-[290px] sm:min-h-[310px]"
                >
                  <SyncTransferShowcase />
                </ShowcaseFrame>
              </div>

              <div className="flex flex-1 flex-col justify-between p-7 md:p-9">
                <div>
                  <p className="text-[12px] font-semibold tracking-[0.04em] text-[#0071e3] uppercase dark:text-[#2997ff]">
                    {t("h2.eyebrow")}
                  </p>
                  <h3
                    className="mt-2.5 mb-3 text-[#1d1d1f] dark:text-[#f5f5f7]"
                    style={{
                      fontSize: "clamp(1.45rem, 2.4vw, 1.9rem)",
                      fontWeight: 600,
                      letterSpacing: "-0.028em",
                      lineHeight: 1.15,
                      textWrap: "balance",
                    }}
                  >
                    {t("h2.title")}
                  </h3>
                  <p className="mb-6 text-[15px] leading-[1.58] text-[#6e6e73] dark:text-[#a1a1a6]">
                    {t("h2.lede")}
                  </p>
                </div>
                <FeatureBullets t={t} ns="h2" compact />
              </div>
            </div>
          </AnimateIn>

          {/* Bento Showcase 3: Right Tall Tile (h3 — Plugins & CLI, 5 cols) */}
          <AnimateIn delay={0.1} duration={0.55} className="lg:col-span-5">
            <div className="bento-tile flex h-full flex-col overflow-hidden">
              <div className="border-b border-[var(--bento-border)] bg-[var(--bento-tile-muted)] p-5 md:p-6">
                <ShowcaseFrame
                  windowTitle="Plugins & unic CLI"
                  backdropClass="from-violet-400/18 via-indigo-400/10 to-blue-400/20 dark:from-violet-500/22 dark:via-indigo-500/15 dark:to-blue-500/25"
                  aspectClass="min-h-[290px] sm:min-h-[310px]"
                >
                  <ExtendCliShowcase />
                </ShowcaseFrame>
              </div>

              <div className="flex flex-1 flex-col justify-between p-7 md:p-9">
                <div>
                  <p className="text-[12px] font-semibold tracking-[0.04em] text-[#0071e3] uppercase dark:text-[#2997ff]">
                    {t("h3.eyebrow")}
                  </p>
                  <h3
                    className="mt-2.5 mb-3 text-[#1d1d1f] dark:text-[#f5f5f7]"
                    style={{
                      fontSize: "clamp(1.45rem, 2.4vw, 1.9rem)",
                      fontWeight: 600,
                      letterSpacing: "-0.028em",
                      lineHeight: 1.15,
                      textWrap: "balance",
                    }}
                  >
                    {t("h3.title")}
                  </h3>
                  <p className="mb-6 text-[15px] leading-[1.58] text-[#6e6e73] dark:text-[#a1a1a6]">
                    {t("h3.lede")}
                  </p>
                </div>
                <FeatureBullets t={t} ns="h3" compact />
              </div>
            </div>
          </AnimateIn>
        </div>

        {/* More Details: Asymmetric 12-Col Bento Grid (5+4+3 / 4+5+3 / 3+5+4) */}
        <div className="mt-16 md:mt-24">
          <div className="mb-8 md:mb-10">
            <AnimateIn variant="fade-in" duration={0.5}>
              <p className="text-[12.5px] font-semibold tracking-[0.04em] text-[#86868b] uppercase">
                {t("moreEyebrow")}
              </p>
            </AnimateIn>
            <AnimateIn delay={0.06} duration={0.5}>
              <h3
                className="mt-2 text-[#1d1d1f] dark:text-[#f5f5f7]"
                style={{
                  fontSize: "clamp(1.5rem, 2.8vw, 2.15rem)",
                  fontWeight: 600,
                  letterSpacing: "-0.028em",
                  lineHeight: 1.15,
                }}
              >
                {t("moreTitle")}
              </h3>
            </AnimateIn>
          </div>

          <StaggerIn
            stagger={0.04}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:gap-5"
          >
            {moreItems.map((it) => {
              const Icon = it.icon;
              const isDark = it.variant === "dark";
              const isAccent = it.variant === "accent";
              const tileClass = isDark
                ? "bento-tile-dark"
                : isAccent
                  ? "bento-tile-accent"
                  : "bento-tile";

              return (
                <StaggerChild key={it.key} className={it.span}>
                  <div
                    className={`${tileClass} flex h-full flex-col justify-between gap-5 p-6 md:p-7`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className={
                          isDark
                            ? "inline-flex size-10 items-center justify-center rounded-2xl bg-white/10 text-[#2997ff]"
                            : "inline-flex size-10 items-center justify-center rounded-2xl bg-[#0071e3]/10 text-[#0071e3] dark:bg-[#2997ff]/15 dark:text-[#2997ff]"
                        }
                      >
                        <Icon className="size-[18px]" strokeWidth={1.75} />
                      </div>
                      {it.badge}
                    </div>

                    <div>
                      <div
                        className={
                          isDark
                            ? "mb-1.5 text-[16.5px] font-semibold tracking-[-0.018em] text-[#f5f5f7]"
                            : "mb-1.5 text-[16.5px] font-semibold tracking-[-0.018em] text-[#1d1d1f] dark:text-[#f5f5f7]"
                        }
                      >
                        {tMore(`${it.key}Title`)}
                      </div>
                      <div
                        className={
                          isDark
                            ? "text-[14px] leading-[1.6] text-[#a1a1a6]"
                            : "text-[14px] leading-[1.6] text-[#6e6e73] dark:text-[#a1a1a6]"
                        }
                      >
                        {tMore(`${it.key}Desc`)}
                      </div>
                    </div>
                  </div>
                </StaggerChild>
              );
            })}
          </StaggerIn>
        </div>
      </div>
    </section>
  );
}
