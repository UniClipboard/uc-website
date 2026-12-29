import { ChevronDown } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";

import { BrandLogo } from "./BrandLogo";

const tools = ["uc", "icloud", "selfhost", "manager"] as const;
const criteria = ["useCase", "platforms", "sync", "account", "cost"] as const;

export async function ComparisonSection() {
  const t = await getTranslations("landing.comparison");
  const columns = tools.map((tool) => ({ tool, name: t(`tools.${tool}`) }));
  const rows = criteria.map((key) => ({
    key,
    label: t(`rows.${key}.label`),
    cells: columns.map(({ tool, name }) => ({
      tool,
      name,
      text: t(`rows.${key}.${tool}`),
    })),
  }));

  return (
    <section id="compare" className="py-10 hyphens-auto md:py-16">
      <div className="landing-shell">
        <div className="mb-7 max-w-[780px] md:mb-10">
          <p className="text-[13px] font-semibold tracking-[0.04em] text-[var(--apple-blue)] uppercase">
            {t("eyebrow")}
          </p>
          <h2
            id="compare-title"
            className="mt-2.5 text-[clamp(1.9rem,4.2vw,3.1rem)] leading-[1.12] font-semibold tracking-[-0.035em] text-balance"
          >
            {t("title")}
          </h2>
        </div>

        <div className="bento-tile hidden overflow-hidden lg:block">
          <table
            aria-labelledby="compare-title"
            className="w-full table-fixed text-start text-[14.5px] leading-relaxed"
          >
            <thead>
              <tr className="border-b border-[var(--bento-border)]">
                <th
                  scope="col"
                  className="w-[16%] px-5 py-5 text-start font-medium text-[var(--apple-ink-secondary)]"
                >
                  {t("criterion")}
                </th>
                {columns.map(({ tool, name }) => (
                  <th
                    key={tool}
                    scope="col"
                    className={cn(
                      "px-5 py-5 text-start text-[15px] font-semibold",
                      tool === "uc" &&
                        "bg-[#0071e3]/[0.06] text-[var(--apple-blue)] dark:bg-[#2997ff]/10",
                    )}
                  >
                    {tool === "uc" && (
                      <BrandLogo
                        size={18}
                        variant="glyph"
                        className="me-2 inline-block align-text-bottom"
                      />
                    )}
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--bento-border)]">
              {rows.map(({ key, label, cells }) => (
                <tr key={key}>
                  <th scope="row" className="px-5 py-4 text-start font-medium">
                    {label}
                  </th>
                  {cells.map(({ tool, text }) => (
                    <td
                      key={tool}
                      className={cn(
                        "px-5 py-4",
                        tool === "uc"
                          ? "bg-[#0071e3]/[0.06] font-medium dark:bg-[#2997ff]/10"
                          : "text-[var(--apple-ink-secondary)]",
                      )}
                    >
                      {text}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bento-tile divide-y divide-[var(--bento-border)] px-4 sm:px-6 lg:hidden">
          {rows.map(({ key, label, cells }, index) => (
            <details key={key} open={index === 0} className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 rounded-lg py-3 text-[16px] font-semibold hover:text-[var(--apple-blue)] [&::-webkit-details-marker]:hidden">
                {label}
                <ChevronDown
                  aria-hidden
                  className="size-4 shrink-0 text-[var(--apple-ink-secondary)] group-open:rotate-180 motion-safe:transition-transform"
                />
              </summary>
              <dl className="space-y-3 pb-5 text-[14px] leading-relaxed">
                {cells.map(({ tool, name, text }) => (
                  <div
                    key={tool}
                    className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
                  >
                    <dt
                      className={
                        tool === "uc"
                          ? "font-semibold text-[var(--apple-blue)]"
                          : "font-medium"
                      }
                    >
                      {name}
                    </dt>
                    <dd className="text-[var(--apple-ink-secondary)]">
                      {text}
                    </dd>
                  </div>
                ))}
              </dl>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
