import { Cpu, Layers, Lock, Puzzle, Terminal } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { AnimateIn, StaggerChild, StaggerIn } from "./AnimateIn";

const MINI_PLATFORMS = [
  "macOS",
  "Windows",
  "Linux",
  "iOS",
  "Android",
  "CLI",
] as const;

export async function WhyUnicSection() {
  const t = await getTranslations("landing.why");

  return (
    <section
      id="why-unic"
      className="relative isolate overflow-hidden bg-[var(--bento-canvas)] py-[64px] md:py-[96px]"
    >
      <div className="landing-shell">
        <div className="mb-10 max-w-[740px] md:mb-12">
          <AnimateIn variant="fade-in" duration={0.45}>
            <p className="text-[13px] font-semibold tracking-[0.04em] text-[#0071e3] uppercase dark:text-[#2997ff]">
              {t("eyebrow")}
            </p>
          </AnimateIn>
          <AnimateIn delay={0.05} duration={0.55}>
            <h2
              className="mt-2.5 text-[#1d1d1f] dark:text-[#f5f5f7]"
              style={{
                fontSize: "clamp(1.9rem, 4.2vw, 3.1rem)",
                fontWeight: 600,
                letterSpacing: "-0.035em",
                lineHeight: 1.08,
                textWrap: "balance",
              }}
            >
              {t("title")}
            </h2>
          </AnimateIn>
        </div>

        {/* 12-column Asymmetric Bento Manifesto: 7+5 / 5+7 */}
        <StaggerIn
          stagger={0.06}
          className="grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-5"
        >
          {/* c1 — Wide Light Bento Tile (7 cols) */}
          <StaggerChild className="md:col-span-7">
            <div className="bento-tile flex h-full flex-col justify-between gap-7 p-7 md:p-9">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-[#0071e3]/10 text-[#0071e3] dark:bg-[#2997ff]/15 dark:text-[#2997ff]">
                    <Layers className="size-5" strokeWidth={1.75} />
                  </span>
                  <span className="text-[12px] font-semibold tracking-[0.06em] text-[#86868b] tabular-nums">
                    01
                  </span>
                </div>
                <span className="rounded-full border border-[var(--bento-border)] bg-[var(--bento-tile-muted)] px-3 py-1 text-[11.5px] font-medium text-[#6e6e73] dark:text-[#a1a1a6]">
                  Local-first · 6 Platforms
                </span>
              </div>

              <div>
                <h3
                  className="mb-2.5 text-[#1d1d1f] dark:text-[#f5f5f7]"
                  style={{
                    fontSize: "clamp(1.3rem, 2.1vw, 1.6rem)",
                    fontWeight: 600,
                    letterSpacing: "-0.026em",
                    lineHeight: 1.22,
                  }}
                >
                  {t("c1Title")}
                </h3>
                <p className="max-w-[540px] text-[15px] leading-[1.6] text-[#6e6e73] dark:text-[#a1a1a6]">
                  {t("c1Desc")}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 border-t border-[var(--bento-border)] pt-4">
                {MINI_PLATFORMS.map((p) => (
                  <span
                    key={p}
                    className="rounded-full border border-[var(--bento-border)] bg-[var(--bento-tile-muted)] px-2.5 py-0.5 text-[11.5px] font-medium text-[#6e6e73] dark:text-[#a1a1a6]"
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>
          </StaggerChild>

          {/* c2 — High-Contrast Obsidian Focal Tile (5 cols) */}
          <StaggerChild className="md:col-span-5">
            <div className="bento-tile-dark relative flex h-full flex-col justify-between gap-7 overflow-hidden p-7 md:p-9">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-10 -bottom-12 size-48 rounded-full bg-[#2997ff]/20 blur-3xl"
              />
              <div className="relative flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-white/10 text-[#2997ff]">
                    <Cpu className="size-5" strokeWidth={1.75} />
                  </span>
                  <span className="text-[12px] font-semibold tracking-[0.06em] text-white/45 tabular-nums">
                    02
                  </span>
                </div>
                <span className="rounded-full border border-white/12 bg-white/[0.06] px-3 py-1 text-[11.5px] font-medium text-white/75">
                  Go Core · Native UI
                </span>
              </div>

              <div className="relative">
                <h3
                  className="mb-2.5 text-[#f5f5f7]"
                  style={{
                    fontSize: "clamp(1.25rem, 2vw, 1.5rem)",
                    fontWeight: 600,
                    letterSpacing: "-0.024em",
                    lineHeight: 1.24,
                  }}
                >
                  {t("c2Title")}
                </h3>
                <p className="text-[15px] leading-[1.6] text-[#a1a1a6]">
                  {t("c2Desc")}
                </p>
              </div>

              <div className="relative flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[11.5px] text-white/55">
                <span>unicd · Go engine</span>
                <span className="text-[#2997ff]">Zero Electron</span>
              </div>
            </div>
          </StaggerChild>

          {/* c3 — Optical Accent Tile (5 cols) */}
          <StaggerChild className="md:col-span-5">
            <div className="bento-tile-accent flex h-full flex-col justify-between gap-7 p-7 md:p-9">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/18 dark:text-emerald-400">
                    <Lock className="size-5" strokeWidth={1.75} />
                  </span>
                  <span className="text-[12px] font-semibold tracking-[0.06em] text-[#86868b] tabular-nums">
                    03
                  </span>
                </div>
                <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[11.5px] font-medium text-emerald-700 dark:text-emerald-400">
                  Zero Sign-in · E2E
                </span>
              </div>

              <div>
                <h3
                  className="mb-2.5 text-[#1d1d1f] dark:text-[#f5f5f7]"
                  style={{
                    fontSize: "clamp(1.25rem, 2vw, 1.5rem)",
                    fontWeight: 600,
                    letterSpacing: "-0.024em",
                    lineHeight: 1.24,
                  }}
                >
                  {t("c3Title")}
                </h3>
                <p className="text-[15px] leading-[1.6] text-[#6e6e73] dark:text-[#a1a1a6]">
                  {t("c3Desc")}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--bento-border)] pt-4 font-mono text-[11.5px] text-[#6e6e73] dark:text-[#a1a1a6]">
                <span>9F4A · C201 · 88E3</span>
                <span className="font-sans font-medium text-emerald-600 dark:text-emerald-400">
                  P2P Verified
                </span>
              </div>
            </div>
          </StaggerChild>

          {/* c4 — Wide Light Bento Tile (7 cols) */}
          <StaggerChild className="md:col-span-7">
            <div className="bento-tile flex h-full flex-col justify-between gap-7 p-7 md:p-9">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-600 dark:bg-violet-500/18 dark:text-violet-400">
                    <Puzzle className="size-5" strokeWidth={1.75} />
                  </span>
                  <span className="text-[12px] font-semibold tracking-[0.06em] text-[#86868b] tabular-nums">
                    04
                  </span>
                </div>
                <span className="rounded-full border border-[var(--bento-border)] bg-[var(--bento-tile-muted)] px-3 py-1 text-[11.5px] font-medium text-[#6e6e73] dark:text-[#a1a1a6]">
                  Go / Lua · unic CLI
                </span>
              </div>

              <div>
                <h3
                  className="mb-2.5 text-[#1d1d1f] dark:text-[#f5f5f7]"
                  style={{
                    fontSize: "clamp(1.3rem, 2.1vw, 1.6rem)",
                    fontWeight: 600,
                    letterSpacing: "-0.026em",
                    lineHeight: 1.22,
                  }}
                >
                  {t("c4Title")}
                </h3>
                <p className="max-w-[540px] text-[15px] leading-[1.6] text-[#6e6e73] dark:text-[#a1a1a6]">
                  {t("c4Desc")}
                </p>
              </div>

              <div className="flex items-center gap-2.5 rounded-[14px] border border-[var(--bento-border)] bg-[var(--bento-tile-muted)] px-3.5 py-2.5 font-mono text-[12px] text-[#1d1d1f] dark:text-[#f5f5f7]">
                <Terminal className="size-3.5 shrink-0 text-[#0071e3] dark:text-[#2997ff]" />
                <code className="truncate">
                  $ unic send --to all -f ./photos
                </code>
              </div>
            </div>
          </StaggerChild>
        </StaggerIn>
      </div>
    </section>
  );
}
