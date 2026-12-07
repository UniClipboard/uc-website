import { Check, Minus, X } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { AnimateIn } from "./AnimateIn";
import { BrandLogo } from "./BrandLogo";

type Verdict = "yes" | "no" | "partial" | "neutral";

type RowConfig = {
  key: string;
  verdicts: Record<Tool, Verdict>;
};

type Tool = "uc" | "icloud" | "selfhost" | "manager";

const tools: Tool[] = ["uc", "icloud", "selfhost", "manager"];

const rows: RowConfig[] = [
  {
    key: "crossPlatform",
    verdicts: { uc: "yes", icloud: "no", selfhost: "partial", manager: "no" },
  },
  {
    key: "e2e",
    verdicts: {
      uc: "yes",
      icloud: "partial",
      selfhost: "partial",
      manager: "no",
    },
  },
  {
    key: "infra",
    verdicts: { uc: "yes", icloud: "yes", selfhost: "no", manager: "yes" },
  },
  {
    key: "history",
    verdicts: {
      uc: "yes",
      icloud: "no",
      selfhost: "partial",
      manager: "yes",
    },
  },
  {
    key: "noAccount",
    verdicts: {
      uc: "yes",
      icloud: "no",
      selfhost: "partial",
      manager: "no",
    },
  },
  {
    key: "transport",
    verdicts: {
      uc: "yes",
      icloud: "partial",
      selfhost: "partial",
      manager: "partial",
    },
  },
  {
    key: "price",
    verdicts: {
      uc: "yes",
      icloud: "yes",
      selfhost: "partial",
      manager: "no",
    },
  },
];

function VerdictGlyph({ verdict }: { verdict: Verdict }) {
  if (verdict === "yes")
    return (
      <span
        aria-hidden
        className="inline-flex size-5 items-center justify-center rounded-full bg-[#0071e3] text-white dark:bg-[#2997ff] dark:text-black"
      >
        <Check className="size-3" strokeWidth={2.75} />
      </span>
    );
  if (verdict === "no")
    return (
      <span
        aria-hidden
        className="inline-flex size-5 items-center justify-center rounded-full bg-black/[0.05] text-[#86868b] dark:bg-white/[0.08] dark:text-[#6e6e73]"
      >
        <X className="size-3" strokeWidth={2.25} />
      </span>
    );
  if (verdict === "partial")
    return (
      <span
        aria-hidden
        className="inline-flex size-5 items-center justify-center rounded-full bg-black/[0.07] text-[#6e6e73] dark:bg-white/[0.1] dark:text-[#a1a1a6]"
      >
        <Minus className="size-3" strokeWidth={2.5} />
      </span>
    );
  return (
    <span
      aria-hidden
      className="inline-flex size-5 items-center justify-center text-[#86868b]"
    >
      ·
    </span>
  );
}

type CellTexts = {
  uc: string;
  icloud: string;
  selfhost: string;
  manager: string;
};

export async function ComparisonSection() {
  const t = await getTranslations("landing.comparison");

  const toolLabels: Record<Tool, string> = {
    uc: t("tools.uc"),
    icloud: t("tools.icloud"),
    selfhost: t("tools.selfhost"),
    manager: t("tools.manager"),
  };

  const toolLabelsShort: Record<Tool, string> = {
    uc: t("toolsShort.uc"),
    icloud: t("toolsShort.icloud"),
    selfhost: t("toolsShort.selfhost"),
    manager: t("toolsShort.manager"),
  };

  const rowData: Array<{
    key: string;
    label: string;
    labelMobile: string;
    cells: CellTexts;
    verdicts: Record<Tool, Verdict>;
  }> = rows.map((r) => ({
    key: r.key,
    label: t(`rows.${r.key}.label`),
    labelMobile: t(`rows.${r.key}.labelMobile`),
    cells: {
      uc: t(`rows.${r.key}.uc`),
      icloud: t(`rows.${r.key}.icloud`),
      selfhost: t(`rows.${r.key}.selfhost`),
      manager: t(`rows.${r.key}.manager`),
    },
    verdicts: r.verdicts,
  }));

  return (
    <section
      id="compare"
      className="relative isolate overflow-hidden bg-[var(--bento-canvas)] py-[64px] md:py-[96px]"
    >
      <div className="landing-shell">
        <div className="mb-10 max-w-[740px] md:mb-12">
          <AnimateIn variant="fade-in" duration={0.5}>
            <p className="text-[13px] font-semibold tracking-[0.04em] text-[#0071e3] uppercase dark:text-[#2997ff]">
              {t("eyebrow")}
            </p>
          </AnimateIn>
          <AnimateIn delay={0.06} duration={0.6}>
            <h2
              className="mt-2.5 mb-3.5 text-[#1d1d1f] dark:text-[#f5f5f7]"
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
          <AnimateIn delay={0.1} duration={0.5}>
            <p className="max-w-[620px] text-[16px] leading-[1.6] text-[#6e6e73] dark:text-[#a1a1a6]">
              {t("subtitle")}
            </p>
          </AnimateIn>
        </div>

        {/* Desktop Bento Comparison Table */}
        <AnimateIn delay={0.14} duration={0.6}>
          <div className="bento-tile hidden overflow-hidden md:block">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-[var(--bento-border)]">
                  <th
                    scope="col"
                    className="px-6 py-5 text-start text-[12px] font-medium text-[#86868b]"
                    style={{ width: "28%" }}
                  >
                    &nbsp;
                  </th>
                  {tools.map((tool) => (
                    <ToolHeader
                      key={tool}
                      label={toolLabels[tool]}
                      highlight={tool === "uc"}
                    />
                  ))}
                </tr>
              </thead>
              <tbody>
                {rowData.map((row, i) => (
                  <tr
                    key={row.key}
                    className={
                      i < rowData.length - 1
                        ? "border-b border-[var(--bento-border)]"
                        : ""
                    }
                  >
                    <th
                      scope="row"
                      className="px-6 py-4.5 text-start text-[14px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7]"
                    >
                      {row.label}
                    </th>
                    {tools.map((tool) => (
                      <td
                        key={tool}
                        className={
                          tool === "uc"
                            ? "bg-[#0071e3]/[0.05] px-5 py-4.5 dark:bg-[#2997ff]/[0.09]"
                            : "px-5 py-4.5"
                        }
                      >
                        <Cell
                          verdict={row.verdicts[tool]}
                          text={row.cells[tool]}
                          highlight={tool === "uc"}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AnimateIn>

        {/* Mobile: compact verdict matrix */}
        <AnimateIn variant="fade-up" duration={0.5} className="md:hidden">
          <div className="bento-tile overflow-hidden">
            <div
              className="grid"
              style={{
                gridTemplateColumns: "minmax(0,1.2fr) repeat(4, 1fr)",
              }}
            >
              <div
                className="border-b border-[var(--apple-hairline)] px-3 py-3"
                aria-hidden
              />
              {tools.map((tool) => {
                const isUC = tool === "uc";
                return (
                  <div
                    key={tool}
                    className={
                      isUC
                        ? "flex items-center justify-center border-b border-[var(--apple-hairline)] bg-[#0071e3]/10 px-1.5 py-3 text-center text-[11px] font-semibold text-[#0071e3] dark:bg-[#2997ff]/18 dark:text-[#2997ff]"
                        : "flex items-center justify-center border-b border-[var(--apple-hairline)] px-1.5 py-3 text-center text-[11px] font-medium text-[#6e6e73] dark:text-[#a1a1a6]"
                    }
                  >
                    {toolLabelsShort[tool]}
                  </div>
                );
              })}
            </div>
            {rowData.map((row, rowIdx) => (
              <div
                key={row.key}
                className="grid"
                style={{
                  gridTemplateColumns: "minmax(0,1.2fr) repeat(4, 1fr)",
                  borderTop:
                    rowIdx > 0 ? "1px solid var(--apple-hairline)" : "none",
                }}
              >
                <div className="flex items-center px-3 py-3 text-[12.5px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
                  {row.labelMobile}
                </div>
                {tools.map((tool) => {
                  const isUC = tool === "uc";
                  return (
                    <div
                      key={tool}
                      className={
                        isUC
                          ? "flex items-center justify-center bg-[#0071e3]/[0.05] py-3 dark:bg-[#2997ff]/[0.08]"
                          : "flex items-center justify-center py-3"
                      }
                      aria-label={row.cells[tool]}
                    >
                      <VerdictGlyph verdict={row.verdicts[tool]} />
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </AnimateIn>

        <p className="mt-6 text-[12px] text-[#86868b]">{t("footnote")}</p>
      </div>
    </section>
  );
}

function ToolHeader({
  label,
  highlight,
}: {
  label: string;
  highlight: boolean;
}): ReactNode {
  return (
    <th
      scope="col"
      className={
        highlight
          ? "bg-[#0071e3]/[0.08] px-5 py-5 text-start text-[13.5px] font-semibold text-[#0071e3] dark:bg-[#2997ff]/[0.14] dark:text-[#2997ff]"
          : "px-5 py-5 text-start text-[13.5px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]"
      }
      style={{ width: "18%" }}
    >
      <span className="inline-flex items-center gap-2">
        {highlight && (
          <span className="inline-flex size-5 items-center justify-center rounded-[6px] bg-[#0071e3] text-white dark:bg-[#2997ff] dark:text-black">
            <BrandLogo size={13} variant="glyph" />
          </span>
        )}
        <span>{label}</span>
      </span>
    </th>
  );
}

function Cell({
  verdict,
  text,
  highlight,
}: {
  verdict: Verdict;
  text: string;
  highlight: boolean;
}): ReactNode {
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 shrink-0">
        <VerdictGlyph verdict={verdict} />
      </span>
      <span
        className={
          highlight
            ? "text-[13.5px] leading-[1.45] font-medium text-[#1d1d1f] dark:text-[#f5f5f7]"
            : "text-[13.5px] leading-[1.45] text-[#6e6e73] dark:text-[#a1a1a6]"
        }
      >
        {text}
      </span>
    </div>
  );
}
