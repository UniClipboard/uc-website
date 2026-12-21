import { Terminal } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { CliCopyButton } from "./CliCopyButton";

const STEPS = [
  {
    num: "01",
    key: "step1",
    accent: false,
  },
  {
    num: "02",
    key: "step2",
    accent: true,
  },
  {
    num: "03",
    key: "step3",
    accent: false,
  },
] as const;

const INSTALL_CMD = "npm install -g @uniclipboard/cli";

export async function QuickStartSection() {
  const t = await getTranslations("landing.howItWorks");

  return (
    <section
      id="how-it-works"
      className="relative isolate overflow-hidden bg-[var(--bento-canvas)] py-10 md:py-16"
    >
      <div className="landing-shell">
        <div className="mb-10 max-w-[740px] md:mb-12">
          <p className="text-[13px] font-semibold tracking-[0.04em] text-[#0071e3] uppercase dark:text-[#2997ff]">
            {t("eyebrow")}
          </p>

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
        </div>

        {/* 12-Col Bento Onboarding Grid: 3 Step Tiles + 2-Part CLI Bento Strip */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
          {STEPS.map((s) => (
            <div
              key={s.key}
              className={`${s.accent ? "bento-tile-accent" : "bento-tile"} p-7 lg:col-span-4`}
            >
              <div className="mb-5 flex items-center gap-3">
                <span className="text-sm font-semibold text-[var(--apple-blue)] tabular-nums">
                  {s.num}
                </span>
                <span
                  aria-hidden
                  className="h-px flex-1 bg-[var(--apple-hairline-strong)]"
                />
              </div>
              <h3 className="mb-2.5 text-[19px] font-semibold tracking-tight">
                {t(`${s.key}Title`)}
              </h3>
              <p className="text-[15px] leading-relaxed text-[var(--apple-ink-secondary)]">
                {t(`${s.key}Desc`)}
              </p>
            </div>
          ))}

          {/* Row 2 Left (8 cols): Dark Obsidian CLI Install Tile */}
          <div className="lg:col-span-8">
            <div className="bento-tile-dark relative flex h-full flex-wrap items-center justify-between gap-4 overflow-hidden px-6 py-5 md:px-7">
              <div
                aria-hidden
                className="pointer-events-none absolute -top-10 -left-10 size-36 rounded-full bg-[#2997ff]/15 blur-3xl"
              />
              <div className="relative flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#111114]">
                  <Terminal className="size-3" />
                  CLI
                </span>
                <code className="font-mono text-[13.5px] font-medium text-[#f5f5f7]">
                  $ {INSTALL_CMD}
                </code>
              </div>
              <div className="relative">
                <CliCopyButton command={INSTALL_CMD} className="text-white" />
              </div>
            </div>
          </div>

          {/* Row 2 Right (4 cols): Quick Command Snippets Tile */}
          <div className="lg:col-span-4">
            <div className="bento-tile flex h-full flex-col justify-center gap-2 px-5 py-4">
              <code className="truncate rounded-[10px] border border-[var(--bento-border)] bg-[var(--bento-tile-muted)] px-3 py-1.5 font-mono text-[11.5px] text-[#1d1d1f] dark:text-[#f5f5f7]">
                $ unic send --to all -f ./photos
              </code>
              <code className="truncate rounded-[10px] border border-[var(--bento-border)] bg-[var(--bento-tile-muted)] px-3 py-1.5 font-mono text-[11.5px] text-[#6e6e73] dark:text-[#a1a1a6]">
                $ unic recv 482913
              </code>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
