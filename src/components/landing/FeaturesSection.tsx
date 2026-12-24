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

import { GlassCard } from "@/components/liquid-glass/glass-card";
import type { GlassOptics } from "@/components/liquid-glass/glass-layer";

import { ExtendCliShowcase } from "./illustrations/ExtendCliShowcase";
import { QuickPanelShowcase } from "./illustrations/QuickPanelShowcase";
import { SyncTransferShowcase } from "./illustrations/SyncTransferShowcase";

const moreItems = [
  { icon: Command, key: "f1" },
  { icon: FolderSync, key: "f4" },
  { icon: Hash, key: "f5" },
  { icon: Puzzle, key: "f6" },
  { icon: Cpu, key: "f7" },
  { icon: Cloud, key: "f10" },
  { icon: Type, key: "f11" },
  { icon: ShieldCheck, key: "f12" },
  { icon: ArrowRightLeft, key: "f13" },
] as const;

const SHOWCASE_GLASS_OPTICS: GlassOptics = {
  borderColor: "#000000",
  borderAlpha: 0.08,
  borderWidth: 1,
  dark: {
    borderColor: "#ffffff",
    borderAlpha: 0.14,
    outlineAlpha: 0.1,
  },
};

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
    <div className="relative isolate flex h-full w-full min-w-0 flex-col">
      <div
        aria-hidden
        className={`pointer-events-none absolute -inset-4 -z-10 bg-gradient-to-br ${backdropClass} blur-2xl`}
      />
      <GlassCard
        tint={0.86}
        blur={8}
        optics={SHOWCASE_GLASS_OPTICS}
        className="relative -me-6 -mb-6 flex w-[calc(100%+1.5rem)] flex-1 flex-col rounded-[20px]"
      >
        <div className="flex h-full w-full flex-1 flex-col overflow-hidden rounded-[inherit] pe-6 pb-6">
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
          <div
            className={`relative flex w-full flex-1 flex-col ${aspectClass}`}
          >
            {children}
          </div>
        </div>
      </GlassCard>
    </div>
  );
}

function parseEyebrow(
  raw: string,
  fallbackNum: string,
): { num: string; label: string } {
  const match = raw.match(/^(\d+)\s*[—–-]\s*(.+)$/);
  if (match) {
    return { num: match[1], label: match[2].trim() };
  }
  return { num: fallbackNum, label: raw };
}

function FeatureNumberBackdrop({
  num,
  glowClass,
  large = false,
}: {
  num: string;
  glowClass: string;
  large?: boolean;
}) {
  return (
    <>
      <span
        aria-hidden
        className={`pointer-events-none absolute -end-20 -top-24 -z-20 size-72 rounded-full bg-gradient-to-br ${glowClass} opacity-55 blur-3xl dark:opacity-65`}
      />
      <span
        aria-hidden
        className={`pointer-events-none absolute -z-10 bg-gradient-to-b from-[#1d1d1f]/[0.09] via-[#1d1d1f]/[0.05] to-[#1d1d1f]/[0.008] bg-clip-text font-bold text-transparent tabular-nums select-none dark:from-white/[0.11] dark:via-white/[0.055] dark:to-white/[0.008] ${
          large
            ? "-end-3 -top-7 md:-end-5 md:-top-9"
            : "-end-3 -top-6 md:-end-4 md:-top-7"
        }`}
        style={{
          fontSize: large
            ? "clamp(9.5rem, 13.5vw, 13.25rem)"
            : "clamp(7.75rem, 10.5vw, 10.25rem)",
          lineHeight: 0.76,
          letterSpacing: "-0.068em",
        }}
      >
        {num}
      </span>
    </>
  );
}

type FeaturesTranslations = Awaited<
  ReturnType<typeof getTranslations<"landing.features">>
>;

function InlineFilterBadge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-md border border-black/[0.08] bg-black/[0.04] px-1.5 py-[1px] align-baseline font-mono text-[0.86em] leading-[1.35] font-medium whitespace-nowrap text-[#1d1d1f] dark:border-white/[0.1] dark:bg-white/[0.08] dark:text-[#f5f5f7]">
      {children}
    </span>
  );
}

const richBadgeTags = {
  badge: (chunks: ReactNode) => <InlineFilterBadge>{chunks}</InlineFilterBadge>,
};

function FeatureBullets({
  t,
  ns,
  compact = false,
}: {
  t: FeaturesTranslations;
  ns: "h1" | "h2" | "h3";
  compact?: boolean;
}) {
  return (
    <ul
      className={`relative z-10 flex list-none flex-col border-t border-[var(--bento-border)] p-0 ${
        compact ? "gap-3 pt-5" : "gap-3.5 pt-6"
      }`}
    >
      {([1, 2, 3] as const).map((i) => (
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
              {t.rich(`${ns}.b${i}Desc`, richBadgeTags)}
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
  const h1Eyebrow = parseEyebrow(t("h1.eyebrow"), "01");
  const h2Eyebrow = parseEyebrow(t("h2.eyebrow"), "02");
  const h3Eyebrow = parseEyebrow(t("h3.eyebrow"), "03");

  return (
    <section id="features" className="bg-[var(--bento-canvas)] py-10 md:py-16">
      <div className="landing-shell">
        <div className="mb-10 max-w-[780px] md:mb-12">
          <p className="text-[13px] font-semibold tracking-[0.04em] text-[#0071e3] uppercase dark:text-[#2997ff]">
            {t("eyebrow")}
          </p>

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
        </div>

        {/* Sculpted 12-Col Bento Feature Wall: Full-width split tile + Paired 7/5 tall tiles */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
          {/* Bento Showcase 1: Full-width Split Tile (h1 — Quick Panel) */}
          <div className="bento-tile grid grid-cols-1 overflow-hidden lg:col-span-12 lg:grid-cols-12">
            <div className="relative isolate flex flex-col justify-between overflow-hidden p-7 md:p-9 lg:col-span-5 lg:p-10">
              <FeatureNumberBackdrop
                num={h1Eyebrow.num}
                glowClass="from-sky-400/20 via-blue-500/10 to-transparent dark:from-sky-500/20 dark:via-blue-600/10 dark:to-transparent"
                large
              />
              <div className="relative z-10">
                <p className="text-[12px] font-semibold tracking-[0.04em] text-[#0071e3] uppercase dark:text-[#2997ff]">
                  <span className="sr-only">{h1Eyebrow.num} — </span>
                  {h1Eyebrow.label}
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
                  {t.rich("h1.lede", richBadgeTags)}
                </p>
              </div>
              <FeatureBullets t={t} ns="h1" />
            </div>

            <div className="relative flex items-stretch overflow-hidden border-t border-[var(--bento-border)] bg-[var(--bento-tile-muted)] ps-5 pe-0 pt-5 pb-0 sm:ps-7 sm:pt-7 md:ps-9 md:pt-9 lg:col-span-7 lg:border-s lg:border-t-0 lg:ps-10 lg:pt-10">
              <ShowcaseFrame
                windowTitle="Quick Panel"
                backdropClass="from-sky-400/20 via-blue-500/10 to-indigo-400/20 dark:from-sky-500/25 dark:via-blue-600/15 dark:to-indigo-500/25"
                aspectClass="min-h-[340px] md:min-h-[380px]"
              >
                <QuickPanelShowcase />
              </ShowcaseFrame>
            </div>
          </div>

          {/* Bento Showcase 2: Left Tall Tile (h2 — Sync & 6-Digit Pickup, 7 cols) */}
          <div className="bento-tile flex h-full flex-col overflow-hidden lg:col-span-7">
            <div className="relative overflow-hidden border-b border-[var(--bento-border)] bg-[var(--bento-tile-muted)] ps-5 pe-0 pt-5 pb-0 sm:ps-6 sm:pt-6">
              <ShowcaseFrame
                windowTitle="Sync & 6-Digit Pickup"
                backdropClass="from-emerald-400/18 via-teal-400/10 to-sky-400/20 dark:from-emerald-500/20 dark:via-teal-500/15 dark:to-sky-500/25"
                aspectClass="min-h-[290px] sm:min-h-[310px]"
              >
                <SyncTransferShowcase />
              </ShowcaseFrame>
            </div>

            <div className="relative isolate flex flex-1 flex-col justify-between overflow-hidden p-7 md:p-9">
              <FeatureNumberBackdrop
                num={h2Eyebrow.num}
                glowClass="from-emerald-400/18 via-teal-400/10 to-transparent dark:from-emerald-500/18 dark:via-teal-500/10 dark:to-transparent"
              />
              <div className="relative z-10">
                <p className="text-[12px] font-semibold tracking-[0.04em] text-[#0071e3] uppercase dark:text-[#2997ff]">
                  <span className="sr-only">{h2Eyebrow.num} — </span>
                  {h2Eyebrow.label}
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

          {/* Bento Showcase 3: Right Tall Tile (h3 — Plugins & CLI, 5 cols) */}
          <div className="bento-tile flex h-full flex-col overflow-hidden lg:col-span-5">
            <div className="relative overflow-hidden border-b border-[var(--bento-border)] bg-[var(--bento-tile-muted)] ps-5 pe-0 pt-5 pb-0 sm:ps-6 sm:pt-6">
              <ShowcaseFrame
                windowTitle="Plugins & unic CLI"
                backdropClass="from-violet-400/18 via-indigo-400/10 to-blue-400/20 dark:from-violet-500/22 dark:via-indigo-500/15 dark:to-blue-500/25"
                aspectClass="min-h-[290px] sm:min-h-[310px]"
              >
                <ExtendCliShowcase />
              </ShowcaseFrame>
            </div>

            <div className="relative isolate flex flex-1 flex-col justify-between overflow-hidden p-7 md:p-9">
              <FeatureNumberBackdrop
                num={h3Eyebrow.num}
                glowClass="from-violet-400/18 via-indigo-400/10 to-transparent dark:from-violet-500/20 dark:via-indigo-500/12 dark:to-transparent"
              />
              <div className="relative z-10">
                <p className="text-[12px] font-semibold tracking-[0.04em] text-[#0071e3] uppercase dark:text-[#2997ff]">
                  <span className="sr-only">{h3Eyebrow.num} — </span>
                  {h3Eyebrow.label}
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
        </div>

        <div className="mt-16 md:mt-24">
          <div className="mb-8 md:mb-10">
            <p className="text-[12.5px] font-semibold tracking-[0.04em] text-[var(--apple-ink-secondary)] uppercase">
              {t("moreEyebrow")}
            </p>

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
          </div>

          <ul className="grid gap-x-9 sm:grid-cols-2 lg:grid-cols-3">
            {moreItems.map(({ key, icon: Icon }) => (
              <li
                key={key}
                className="flex gap-3 border-t border-[var(--apple-hairline-strong)] py-5 sm:py-7"
              >
                <Icon
                  aria-hidden
                  className="mt-1 size-5 shrink-0 text-[var(--apple-blue)]"
                  strokeWidth={1.75}
                />
                <div>
                  <h4 className="mb-1.5 text-[17px] font-semibold tracking-tight">
                    {tMore(`${key}Title`)}
                  </h4>
                  <p className="text-[15px] leading-relaxed text-pretty text-[var(--apple-ink-secondary)]">
                    {tMore(`${key}Desc`)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
