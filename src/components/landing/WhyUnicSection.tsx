import { Cpu, Layers, Lock, Puzzle } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { AnimateIn, StaggerChild, StaggerIn } from "./AnimateIn";

const CARDS = [
  { key: "c1", index: "01", Icon: Layers, badge: "LOCAL + 6 PLATFORMS" },
  { key: "c2", index: "02", Icon: Cpu, badge: "GO CORE · NO ELECTRON" },
  { key: "c3", index: "03", Icon: Lock, badge: "ZERO LOGIN · E2E" },
  { key: "c4", index: "04", Icon: Puzzle, badge: "GO / LUA · UNIC CLI" },
] as const;

export async function WhyUnicSection() {
  const t = await getTranslations("landing.why");

  return (
    <section
      id="why-unic"
      className="border-border bg-background border-b border-dashed py-[72px] md:py-[96px]"
    >
      <div className="landing-shell">
        <AnimateIn variant="fade-in" duration={0.45}>
          <p className="landing-kicker">{t("eyebrow")}</p>
        </AnimateIn>
        <AnimateIn delay={0.05} duration={0.55}>
          <h2
            className="text-foreground mt-4 mb-10 md:mb-12"
            style={{
              fontSize: "clamp(1.75rem, 3.8vw, 2.5rem)",
              fontWeight: 400,
              letterSpacing: "-0.01em",
              lineHeight: 1.2,
              maxWidth: 720,
              textWrap: "balance",
            }}
          >
            {t("title")}
          </h2>
        </AnimateIn>

        <StaggerIn
          stagger={0.06}
          className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6"
        >
          {CARDS.map(({ key, index, Icon, badge }) => (
            <StaggerChild key={key}>
              <div className="pixel-box-soft bg-card flex h-full flex-col justify-between gap-4 p-6 transition-transform duration-100 md:hover:-translate-y-0.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="pixel-box-soft bg-bg2 text-foreground inline-flex size-8 items-center justify-center">
                      <Icon className="size-4" strokeWidth={1.6} />
                    </span>
                    <span className="font-pixel text-muted2 text-[10px] tracking-[0.1em]">
                      {index}
                    </span>
                  </div>
                  <span className="border-border bg-bg2 text-muted-foreground font-pixel border px-2 py-0.5 text-[9px] tracking-[0.08em]">
                    {badge}
                  </span>
                </div>

                <div>
                  <h3
                    className="text-foreground mb-2"
                    style={{
                      fontSize: "clamp(1.1rem, 1.8vw, 1.25rem)",
                      lineHeight: 1.35,
                    }}
                  >
                    {t(`${key}Title`)}
                  </h3>
                  <p
                    className="text-muted-foreground"
                    style={{ fontSize: 14, lineHeight: 1.7 }}
                  >
                    {t(`${key}Desc`)}
                  </p>
                </div>
              </div>
            </StaggerChild>
          ))}
        </StaggerIn>
      </div>
    </section>
  );
}
