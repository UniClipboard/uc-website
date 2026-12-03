import type { LucideIcon } from "lucide-react";
import {
  ArrowRightLeft,
  Cloud,
  Command,
  Cpu,
  FolderSync,
  Hash,
  Puzzle,
  Search,
  ShieldCheck,
  Terminal,
  Type,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ReactElement } from "react";

import { AnimateIn, StaggerChild, StaggerIn } from "./AnimateIn";
import { ExtendCliShowcase } from "./illustrations/ExtendCliShowcase";
import { QuickPanelShowcase } from "./illustrations/QuickPanelShowcase";
import { SyncTransferShowcase } from "./illustrations/SyncTransferShowcase";

type Hero = {
  ns: "h1" | "h2" | "h3";
  windowTitle: string;
  Illustration: () => ReactElement;
  Icon: LucideIcon;
  animated?: boolean;
};

const heroes: Hero[] = [
  {
    ns: "h1",
    windowTitle: "QUICK_PANEL.APP",
    Illustration: QuickPanelShowcase,
    Icon: Search,
    animated: true,
  },
  {
    ns: "h2",
    windowTitle: "SYNC_6DIGIT.NET",
    Illustration: SyncTransferShowcase,
    Icon: FolderSync,
    animated: true,
  },
  {
    ns: "h3",
    windowTitle: "PLUGINS_CLI.SH",
    Illustration: ExtendCliShowcase,
    Icon: Terminal,
    animated: true,
  },
];

type More = { icon: LucideIcon; key: string };
const moreItems: More[] = [
  { icon: Command, key: "f1" },
  { icon: FolderSync, key: "f4" },
  { icon: Hash, key: "f5" },
  { icon: Puzzle, key: "f6" },
  { icon: Cpu, key: "f7" },
  { icon: Cloud, key: "f10" },
  { icon: Type, key: "f11" },
  { icon: ShieldCheck, key: "f12" },
  { icon: ArrowRightLeft, key: "f13" },
];

function HeroBlock({
  t,
  ns,
  windowTitle,
  Illustration,
  animated,
  flip,
  isLast,
}: {
  t: (k: string) => string;
  ns: Hero["ns"];
  windowTitle: string;
  Illustration: () => ReactElement;
  animated?: boolean;
  flip: boolean;
  isLast: boolean;
}) {
  const media = (
    <AnimateIn delay={0.08} duration={0.6}>
      <div className="pixel-card bg-card relative flex flex-col">
        {/* Playdate pixel window bar */}
        <div className="border-border bg-card text-foreground flex h-8 shrink-0 items-center gap-2.5 border-b-2 px-2.5">
          <span
            aria-hidden
            className="bg-foreground/70 inline-block size-2 shrink-0"
          />
          <div
            className="pixel-pinstripe h-2.5 flex-1 opacity-75"
            aria-hidden
          />
          <span className="font-pixel text-muted-foreground shrink-0 px-1.5 text-[9.5px] tracking-[0.12em] uppercase">
            {windowTitle}
          </span>
          <div
            className="pixel-pinstripe h-2.5 flex-1 opacity-75"
            aria-hidden
          />
        </div>
        <div
          className="pixel-surface-dots bg-bg2 relative w-full overflow-hidden"
          style={{
            aspectRatio: "16 / 10",
          }}
        >
          <div
            className={
              animated
                ? "text-foreground absolute inset-0 flex items-center justify-center"
                : "text-foreground pointer-events-none absolute inset-0 flex items-center justify-center opacity-40"
            }
          >
            <Illustration />
          </div>
        </div>
      </div>
    </AnimateIn>
  );

  const text = (
    <div>
      <AnimateIn variant="fade-in" duration={0.5}>
        <p className="landing-kicker">{t(`${ns}.eyebrow`)}</p>
      </AnimateIn>
      <AnimateIn delay={0.05} duration={0.5}>
        <h3
          className="text-foreground mt-3.5 mb-[18px]"
          style={{
            fontSize: "clamp(1.75rem, 3.2vw, 2.25rem)",
            fontWeight: 600,
            letterSpacing: "-0.025em",
            lineHeight: 1.15,
            textWrap: "balance",
          }}
        >
          {t(`${ns}.title`)}
        </h3>
      </AnimateIn>
      <AnimateIn delay={0.1} duration={0.5}>
        <p
          className="text-muted-foreground mb-7"
          style={{ fontSize: 17, lineHeight: 1.55, maxWidth: 460 }}
        >
          {t(`${ns}.lede`)}
        </p>
      </AnimateIn>
      <AnimateIn delay={0.15} duration={0.5}>
        <ul className="border-border flex list-none flex-col gap-3.5 border-t border-dashed p-0 pt-[18px]">
          {[1, 2, 3].map((i) => (
            <li
              key={i}
              className="grid items-baseline gap-3.5"
              style={{ gridTemplateColumns: "30px 1fr" }}
            >
              <span
                className="pixel-box-soft bg-bg2 text-foreground font-pixel inline-flex items-center justify-center px-1 py-0.5 text-center"
                style={{
                  fontSize: 9.5,
                  letterSpacing: "0.04em",
                  lineHeight: 1.2,
                }}
              >
                {String(i).padStart(2, "0")}
              </span>
              <span>
                <span
                  className="text-foreground"
                  style={{
                    fontSize: 15,
                    fontWeight: 600,
                    letterSpacing: "-0.005em",
                  }}
                >
                  {t(`${ns}.b${i}Title`)}
                </span>
                <span
                  className="text-muted-foreground ms-2.5"
                  style={{ fontSize: 14, lineHeight: 1.55 }}
                >
                  {t(`${ns}.b${i}Desc`)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </AnimateIn>
    </div>
  );

  return (
    <div
      className="grid items-center gap-10 py-12 md:grid-cols-2 md:gap-16 md:py-16"
      style={{
        borderBottom: isLast ? "none" : "1px solid var(--border)",
      }}
    >
      {flip ? (
        <>
          {media}
          {text}
        </>
      ) : (
        <>
          {text}
          {media}
        </>
      )}
    </div>
  );
}

function FeatureBlockMobile({
  t,
  ns,
  Icon,
  isLast,
}: {
  t: (k: string) => string;
  ns: Hero["ns"];
  Icon: LucideIcon;
  isLast: boolean;
}) {
  return (
    <div
      className="py-9"
      style={{ borderBottom: isLast ? "none" : "1px solid var(--border)" }}
    >
      <AnimateIn variant="fade-in" duration={0.5}>
        <div className="pixel-box-soft bg-card mb-4 flex size-10 items-center justify-center">
          <Icon className="text-foreground size-[18px]" strokeWidth={1.6} />
        </div>
      </AnimateIn>
      <AnimateIn variant="fade-in" duration={0.5}>
        <p className="landing-kicker">{t(`${ns}.eyebrow`)}</p>
      </AnimateIn>
      <AnimateIn delay={0.05} duration={0.5}>
        <h3
          className="text-foreground mt-2.5 mb-3"
          style={{
            fontSize: "clamp(1.5rem, 6vw, 1.75rem)",
            fontWeight: 600,
            letterSpacing: "-0.02em",
            lineHeight: 1.15,
            textWrap: "balance",
          }}
        >
          {t(`${ns}.title`)}
        </h3>
      </AnimateIn>
      <AnimateIn delay={0.08} duration={0.5}>
        <p
          className="text-muted-foreground mb-5"
          style={{ fontSize: 14.5, lineHeight: 1.6 }}
        >
          {t(`${ns}.lede`)}
        </p>
      </AnimateIn>
      <AnimateIn delay={0.12} duration={0.5}>
        <ul className="border-border flex list-none flex-col gap-3 border-t p-0 pt-4">
          {[1, 2, 3].map((i) => (
            <li
              key={i}
              className="grid items-baseline gap-3"
              style={{ gridTemplateColumns: "18px 1fr" }}
            >
              <span
                className="text-muted2"
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 10,
                  letterSpacing: "0.04em",
                  paddingTop: 2,
                }}
              >
                {String(i).padStart(2, "0")}
              </span>
              <span>
                <span
                  className="text-foreground"
                  style={{
                    fontSize: 14,
                    fontWeight: 600,
                    letterSpacing: "-0.005em",
                  }}
                >
                  {t(`${ns}.b${i}Title`)}
                </span>
                <span
                  className="text-muted-foreground ms-2"
                  style={{ fontSize: 13, lineHeight: 1.55 }}
                >
                  {t(`${ns}.b${i}Desc`)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </AnimateIn>
    </div>
  );
}

export async function FeaturesSection() {
  const t = await getTranslations("landing.features");
  const tMore = await getTranslations("landing.features.more");

  return (
    <section
      id="features"
      className="border-border bg-background border-b border-dashed py-[72px] md:py-[100px]"
    >
      <div className="landing-shell">
        <AnimateIn variant="fade-in" duration={0.5}>
          <p className="landing-kicker">{t("eyebrow")}</p>
        </AnimateIn>
        <AnimateIn delay={0.06} duration={0.6}>
          <h2
            className="text-foreground mt-3.5 mb-8 md:mb-14"
            style={{
              fontSize: "clamp(1.75rem, 4vw, 2.75rem)",
              fontWeight: 600,
              letterSpacing: "-0.025em",
              maxWidth: 720,
              textWrap: "balance",
              lineHeight: 1.15,
            }}
          >
            {t("title")}
          </h2>
        </AnimateIn>

        {/* Desktop hero blocks */}
        <div className="hidden md:block">
          {heroes.map((h, i) => (
            <HeroBlock
              key={h.ns}
              t={t}
              ns={h.ns}
              windowTitle={h.windowTitle}
              Illustration={h.Illustration}
              animated={h.animated}
              flip={i % 2 === 1}
              isLast={i === heroes.length - 1}
            />
          ))}
        </div>

        {/* Mobile hero blocks */}
        <div className="md:hidden">
          {heroes.map((h, i) => (
            <FeatureBlockMobile
              key={h.ns}
              t={t}
              ns={h.ns}
              Icon={h.Icon}
              isLast={i === heroes.length - 1}
            />
          ))}
        </div>

        <div className="mt-14 md:mt-24">
          <AnimateIn variant="fade-in" duration={0.5}>
            <p className="landing-kicker" style={{ color: "var(--muted2)" }}>
              {t("moreEyebrow")}
            </p>
          </AnimateIn>
          <AnimateIn delay={0.06} duration={0.5}>
            <h3
              className="text-foreground mt-3 mb-7 md:mb-9"
              style={{
                fontSize: "clamp(1.375rem, 2.4vw, 1.75rem)",
                fontWeight: 600,
                letterSpacing: "-0.02em",
                lineHeight: 1.2,
              }}
            >
              {t("moreTitle")}
            </h3>
          </AnimateIn>

          <StaggerIn
            stagger={0.05}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-5"
          >
            {moreItems.map((it) => {
              const Icon = it.icon;
              return (
                <StaggerChild key={it.key}>
                  <div className="pixel-box-soft bg-card group relative flex h-full flex-col gap-2.5 p-5 transition-transform duration-100 md:p-6 md:hover:-translate-y-0.5 md:hover:bg-[var(--bg2)]">
                    <div className="pixel-box-soft bg-bg2 md:group-hover:bg-foreground mb-1 flex size-8 items-center justify-center transition-none">
                      <Icon
                        className="text-foreground md:group-hover:text-background size-[15px]"
                        strokeWidth={1.6}
                      />
                    </div>
                    <div
                      className="text-foreground"
                      style={{
                        fontSize: 15,
                        lineHeight: 1.35,
                      }}
                    >
                      {tMore(`${it.key}Title`)}
                    </div>
                    <div
                      className="text-muted-foreground"
                      style={{ fontSize: 13.5, lineHeight: 1.65 }}
                    >
                      {tMore(`${it.key}Desc`)}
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
