import { getTranslations } from "next-intl/server";

import { AnimateIn, StaggerChild, StaggerIn } from "./AnimateIn";

const STEPS = [
  {
    num: "01",
    key: "step1",
    hint: "macOS · Win · Linux · iOS · Android · CLI",
  },
  { num: "02", key: "step2", hint: "⌘ ⌃ V  /  Ctrl Alt V" },
  { num: "03", key: "step3", hint: "6-DIGIT CODE + FINGERPRINT" },
] as const;

export async function QuickStartSection() {
  const t = await getTranslations("landing.howItWorks");

  return (
    <section
      id="how-it-works"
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
          stagger={0.07}
          className="grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6"
        >
          {STEPS.map((s) => (
            <StaggerChild key={s.key}>
              <div className="pixel-box-soft bg-card flex h-full flex-col justify-between gap-4 p-6">
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <span className="bg-foreground text-background font-pixel inline-flex px-2 py-1 text-[10px] tracking-[0.08em]">
                      STEP {s.num}
                    </span>
                    <span className="text-muted2 font-pixel text-[9px]">
                      {s.num}/03
                    </span>
                  </div>
                  <h3
                    className="text-foreground mb-2.5"
                    style={{ fontSize: 17, lineHeight: 1.35 }}
                  >
                    {t(`${s.key}Title`)}
                  </h3>
                  <p
                    className="text-muted-foreground"
                    style={{ fontSize: 13.5, lineHeight: 1.7 }}
                  >
                    {t(`${s.key}Desc`)}
                  </p>
                </div>

                <div className="border-border bg-bg2/70 text-muted-foreground font-pixel border-t border-dashed pt-2.5 text-[9px] tracking-[0.06em]">
                  {s.hint}
                </div>
              </div>
            </StaggerChild>
          ))}
        </StaggerIn>

        {/* CLI quick-start strip */}
        <AnimateIn delay={0.14} duration={0.5}>
          <div className="pixel-box-soft bg-card mt-8 flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-[12.5px]">
            <div className="flex flex-wrap items-center gap-3">
              <span className="bg-foreground text-background font-pixel px-2 py-0.5 text-[9.5px]">
                CLI
              </span>
              <code className="text-foreground">
                $ npm install -g @uniclipboard/cli
              </code>
            </div>
            <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-[11.5px]">
              <code>unic send --to all -f ./photos</code>
              <span aria-hidden>·</span>
              <code>unic recv 482913</code>
            </div>
          </div>
        </AnimateIn>
      </div>
    </section>
  );
}
