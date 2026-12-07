import { Check, ChevronRight, X } from "lucide-react";
import type { ReactNode } from "react";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type Crumb = { label: string; href?: string };

export function BreadcrumbBar({
  items,
  variant = "default",
  className,
}: {
  items: Crumb[];
  variant?: "default" | "dark";
  className?: string;
}) {
  const isDark = variant === "dark";

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn(
        "mb-6 flex flex-wrap items-center gap-1.5 text-[12.5px] font-medium",
        isDark ? "text-white/60" : "text-[#6e6e73] dark:text-[#a1a1a6]",
        className,
      )}
    >
      {items.map((item, i) => {
        const isLast = i === items.length - 1;
        return (
          <span key={i} className="inline-flex items-center gap-1.5">
            {item.href && !isLast ? (
              <Link
                href={item.href}
                className={cn(
                  "transition-colors",
                  isDark
                    ? "hover:text-white"
                    : "hover:text-[#1d1d1f] dark:hover:text-[#f5f5f7]",
                )}
              >
                {item.label}
              </Link>
            ) : (
              <span
                className={
                  isLast
                    ? isDark
                      ? "text-white/90"
                      : "text-[#1d1d1f] dark:text-[#f5f5f7]"
                    : undefined
                }
              >
                {item.label}
              </span>
            )}
            {!isLast && (
              <ChevronRight
                aria-hidden
                className={cn(
                  "size-3.5 rtl:rotate-180",
                  isDark ? "text-white/35" : "text-[#86868b]/70",
                )}
              />
            )}
          </span>
        );
      })}
    </nav>
  );
}

export type ArticleHeroProps = {
  breadcrumbs: Crumb[];
  eyebrow: string;
  title: string;
  subtitle: string;
  lede: string;
  lastUpdatedLabel: string;
  lastUpdatedDate: string;
};

export function ArticleHero({
  breadcrumbs,
  eyebrow,
  title,
  subtitle,
  lede,
  lastUpdatedLabel,
  lastUpdatedDate,
}: ArticleHeroProps) {
  return (
    <section className="pt-[88px] pb-6 md:pt-[96px] md:pb-8">
      <div className="landing-shell">
        <div className="relative isolate overflow-hidden rounded-[32px] border border-white/[0.1] bg-[#07070a] px-6 pt-8 pb-8 text-[#f5f5f7] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.55)] md:rounded-[40px] md:px-12 md:pt-11 md:pb-11 lg:px-14">
          {/* Luminous sapphire radial aura */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-20"
            style={{
              background:
                "radial-gradient(62% 55% at 50% 0%, rgba(41, 151, 255, 0.28) 0%, rgba(99, 102, 241, 0.12) 44%, transparent 78%), radial-gradient(40% 42% at 88% 72%, rgba(56, 189, 248, 0.12) 0%, transparent 70%)",
            }}
          />
          {/* Optical grid */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
              maskImage:
                "radial-gradient(ellipse 75% 65% at 50% 28%, black 18%, transparent 82%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 75% 65% at 50% 28%, black 18%, transparent 82%)",
            }}
          />

          {/* Breadcrumb + Last Updated Pill */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <BreadcrumbBar
              items={breadcrumbs}
              variant="dark"
              className="mb-0"
            />
            <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.06] px-3.5 py-1.5 font-mono text-[11.5px] text-white/80 backdrop-blur-md">
              <span className="text-white/60">{lastUpdatedLabel}</span>
              <span aria-hidden className="text-white/35">
                ·
              </span>
              <time dateTime={lastUpdatedDate} className="text-white">
                {lastUpdatedDate}
              </time>
            </div>
          </div>

          <div className="max-w-[820px]">
            <p className="mb-2.5 text-[12.5px] font-semibold tracking-[0.06em] text-[#2997ff] uppercase">
              {eyebrow}
            </p>
            <h1
              className="text-white"
              style={{
                fontSize: "clamp(2rem, 4.6vw, 3.35rem)",
                fontWeight: 600,
                letterSpacing: "-0.036em",
                lineHeight: 1.08,
                textWrap: "balance",
              }}
            >
              {title}
            </h1>
            <p
              className="mt-4 text-white/75"
              style={{
                fontSize: "clamp(1rem, 1.5vw, 1.15rem)",
                lineHeight: 1.55,
                maxWidth: 680,
                textWrap: "pretty",
              }}
            >
              {subtitle}
            </p>
          </div>

          {lede && (
            <div className="mt-7 border-t border-white/[0.1] pt-6">
              <p
                className="max-w-[760px] text-white/85"
                style={{ fontSize: 16, lineHeight: 1.68, textWrap: "pretty" }}
              >
                {lede}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

type SectionTone = "default" | "alt";

export function TldrSection({
  eyebrow,
  title,
  items,
}: {
  eyebrow: string;
  title: string;
  items: string[];
  tone?: SectionTone;
}) {
  return (
    <section className="py-5 md:py-6">
      <div className="landing-shell">
        <div className="bento-tile-accent p-7 md:p-10 lg:p-12">
          <div className="grid items-start gap-8 md:grid-cols-12 md:gap-10">
            <div className="md:col-span-4">
              <p className="text-[12.5px] font-semibold tracking-[0.05em] text-[#0071e3] uppercase dark:text-[#2997ff]">
                {eyebrow}
              </p>
              <h2
                className="mt-2.5 text-[#1d1d1f] dark:text-[#f5f5f7]"
                style={{
                  fontSize: "clamp(1.6rem, 3vw, 2.15rem)",
                  fontWeight: 600,
                  letterSpacing: "-0.03em",
                  lineHeight: 1.14,
                  textWrap: "balance",
                }}
              >
                {title}
              </h2>
            </div>

            <ul className="m-0 flex list-none flex-col gap-3.5 p-0 md:col-span-8">
              {items.map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3.5 rounded-[18px] border border-[var(--bento-border)] bg-[var(--bento-tile)]/80 px-4 py-3.5 backdrop-blur-sm"
                >
                  <span className="mt-0.5 inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-[#0071e3]/10 px-1.5 font-mono text-[11px] font-semibold text-[#0071e3] dark:bg-[#2997ff]/15 dark:text-[#2997ff]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[15.5px] leading-[1.6] text-[#1d1d1f]/90 dark:text-[#f5f5f7]/90">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

type Pane = { eyebrow: string; title: string; body: string };

export function TwoColumnSection({
  left,
  right,
}: {
  left: Pane;
  right: Pane;
  tone?: SectionTone;
}) {
  return (
    <section className="py-5 md:py-6">
      <div className="landing-shell">
        <div className="grid gap-5 md:grid-cols-2 md:gap-6">
          {[left, right].map((pane, i) => (
            <div key={i} className="bento-tile p-7 md:p-9">
              <p className="text-[12.5px] font-semibold tracking-[0.05em] text-[#0071e3] uppercase dark:text-[#2997ff]">
                {pane.eyebrow}
              </p>
              <h2
                className="mt-2.5 mb-4 text-[#1d1d1f] dark:text-[#f5f5f7]"
                style={{
                  fontSize: "clamp(1.45rem, 2.5vw, 1.85rem)",
                  fontWeight: 600,
                  letterSpacing: "-0.028em",
                  lineHeight: 1.18,
                  textWrap: "balance",
                }}
              >
                {pane.title}
              </h2>
              <p className="text-[15.5px] leading-[1.68] text-[#6e6e73] dark:text-[#a1a1a6]">
                {pane.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export type ComparisonRow = {
  feature: string;
  uc: string;
  other: string;
};

export function ComparisonTable({
  eyebrow,
  title,
  featureHeader,
  ucHeader,
  otherHeader,
  rows,
  note,
}: {
  eyebrow: string;
  title: string;
  featureHeader: string;
  ucHeader: string;
  otherHeader: string;
  rows: ComparisonRow[];
  note?: string;
  tone?: SectionTone;
}) {
  return (
    <section className="py-5 md:py-6">
      <div className="landing-shell">
        <div className="mb-6 max-w-[720px] md:mb-8">
          <p className="text-[12.5px] font-semibold tracking-[0.05em] text-[#0071e3] uppercase dark:text-[#2997ff]">
            {eyebrow}
          </p>
          <h2
            className="mt-2 text-[#1d1d1f] dark:text-[#f5f5f7]"
            style={{
              fontSize: "clamp(1.65rem, 3.2vw, 2.25rem)",
              fontWeight: 600,
              letterSpacing: "-0.03em",
              lineHeight: 1.14,
              textWrap: "balance",
            }}
          >
            {title}
          </h2>
        </div>

        <div className="bento-tile overflow-hidden">
          <div className="overflow-x-auto">
            <table
              className="w-full border-collapse text-start"
              style={{ minWidth: 640 }}
            >
              <thead>
                <tr className="border-b border-[var(--bento-border)] bg-[var(--bento-tile-muted)]/70">
                  <th
                    scope="col"
                    className="px-6 py-4 font-mono text-[11px] font-medium tracking-[0.06em] text-[#86868b] uppercase"
                  >
                    {featureHeader}
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-4 text-[14px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <span className="inline-flex size-5 items-center justify-center rounded-full bg-[#0071e3]/12 text-[#0071e3] dark:bg-[#2997ff]/18 dark:text-[#2997ff]">
                        <Check
                          aria-hidden
                          className="size-3"
                          strokeWidth={2.6}
                        />
                      </span>
                      {ucHeader}
                    </span>
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-4 text-[14px] font-medium text-[#6e6e73] dark:text-[#a1a1a6]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <span className="inline-flex size-5 items-center justify-center rounded-full bg-black/[0.05] text-[#86868b] dark:bg-white/[0.08]">
                        <X aria-hidden className="size-3" strokeWidth={2.2} />
                      </span>
                      {otherHeader}
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr
                    key={i}
                    className="border-b border-[var(--bento-border)] last:border-b-0"
                  >
                    <th
                      scope="row"
                      className="px-6 py-4.5 align-top text-[14px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]"
                    >
                      {row.feature}
                    </th>
                    <td className="px-6 py-4.5 align-top text-[14px] leading-[1.6] text-[#1d1d1f]/90 dark:text-[#f5f5f7]/90">
                      {row.uc}
                    </td>
                    <td className="px-6 py-4.5 align-top text-[14px] leading-[1.6] text-[#6e6e73] dark:text-[#a1a1a6]">
                      {row.other}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {note && (
          <p className="mt-4 ps-1 font-mono text-[11.5px] tracking-[0.03em] text-[#86868b]">
            {note}
          </p>
        )}
      </div>
    </section>
  );
}

export function StepsSection({
  eyebrow,
  title,
  steps,
}: {
  eyebrow: string;
  title: string;
  steps: string[];
  tone?: SectionTone;
}) {
  return (
    <section id="how-to-set-it-up" className="py-5 md:py-6">
      <div className="landing-shell">
        <div className="bento-tile p-7 md:p-10 lg:p-12">
          <div className="grid items-start gap-8 md:grid-cols-12 md:gap-10">
            <div className="md:col-span-4">
              <p className="text-[12.5px] font-semibold tracking-[0.05em] text-[#0071e3] uppercase dark:text-[#2997ff]">
                {eyebrow}
              </p>
              <h2
                className="mt-2.5 text-[#1d1d1f] dark:text-[#f5f5f7]"
                style={{
                  fontSize: "clamp(1.6rem, 3vw, 2.15rem)",
                  fontWeight: 600,
                  letterSpacing: "-0.03em",
                  lineHeight: 1.14,
                  textWrap: "balance",
                }}
              >
                {title}
              </h2>
            </div>

            <ol className="m-0 flex list-none flex-col divide-y divide-[var(--bento-border)] p-0 md:col-span-8">
              {steps.map((step, i) => (
                <li
                  key={i}
                  className="flex items-start gap-4 py-4.5 first:pt-0 last:pb-0"
                >
                  <span className="mt-0.5 inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full border border-[var(--bento-border)] bg-[var(--bento-tile-muted)] px-2 font-mono text-[12px] font-semibold text-[#0071e3] dark:text-[#2997ff]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[15.5px] leading-[1.65] text-[#1d1d1f]/90 dark:text-[#f5f5f7]/90">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

export function VerdictSection({
  eyebrow,
  title,
  body,
}: {
  eyebrow: string;
  title: string;
  body: string;
  tone?: SectionTone;
}) {
  return (
    <section className="py-5 md:py-6">
      <div className="landing-shell">
        <div className="bento-tile p-7 md:p-10 lg:p-12">
          <div className="max-w-[780px]">
            <p className="text-[12.5px] font-semibold tracking-[0.05em] text-[#0071e3] uppercase dark:text-[#2997ff]">
              {eyebrow}
            </p>
            <h2
              className="mt-2.5 mb-5 text-[#1d1d1f] dark:text-[#f5f5f7]"
              style={{
                fontSize: "clamp(1.65rem, 3.2vw, 2.25rem)",
                fontWeight: 600,
                letterSpacing: "-0.03em",
                lineHeight: 1.14,
                textWrap: "balance",
              }}
            >
              {title}
            </h2>
            <p className="text-[17px] leading-[1.7] text-[#1d1d1f]/88 dark:text-[#f5f5f7]/88">
              {body}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export type FaqItem = { q: string; a: string };

export function FaqGrid({
  eyebrow,
  title,
  items,
}: {
  eyebrow: string;
  title: string;
  items: FaqItem[];
  tone?: SectionTone;
}) {
  return (
    <section className="py-5 md:py-6">
      <div className="landing-shell">
        <div className="grid items-start gap-6 md:grid-cols-12">
          <div className="md:sticky md:top-24 md:col-span-5">
            <div className="bento-tile p-7 md:p-8">
              <p className="text-[12.5px] font-semibold tracking-[0.05em] text-[#0071e3] uppercase dark:text-[#2997ff]">
                {eyebrow}
              </p>
              <h2
                className="mt-2.5 text-[#1d1d1f] dark:text-[#f5f5f7]"
                style={{
                  fontSize: "clamp(1.65rem, 3.2vw, 2.25rem)",
                  fontWeight: 600,
                  letterSpacing: "-0.03em",
                  lineHeight: 1.12,
                  textWrap: "balance",
                }}
              >
                {title}
              </h2>
            </div>
          </div>

          <div className="bento-tile divide-y divide-[var(--bento-border)] md:col-span-7">
            {items.map((item, i) => (
              <div key={i} className="p-6 md:p-7">
                <h3 className="mb-2 text-[16px] leading-[1.4] font-semibold tracking-[-0.01em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                  {item.q}
                </h3>
                <p className="text-[15px] leading-[1.65] text-[#6e6e73] dark:text-[#a1a1a6]">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

type CtaButton = { label: string; href: string };

export function CtaCard({
  eyebrow,
  title,
  body,
  primary,
  secondary,
}: {
  eyebrow: string;
  title: string;
  body: string;
  primary: CtaButton;
  secondary?: CtaButton;
  tone?: SectionTone;
}) {
  return (
    <section className="pt-6 pb-20 md:pt-8 md:pb-28">
      <div className="landing-shell">
        <div className="bento-tile-accent flex flex-col gap-6 p-7 md:flex-row md:items-center md:justify-between md:p-10 lg:p-12">
          <div className="max-w-[580px]">
            <p className="text-[12.5px] font-semibold tracking-[0.05em] text-[#0071e3] uppercase dark:text-[#2997ff]">
              {eyebrow}
            </p>
            <h2
              className="mt-2 text-[#1d1d1f] dark:text-[#f5f5f7]"
              style={{
                fontSize: "clamp(1.5rem, 3vw, 2.1rem)",
                fontWeight: 600,
                letterSpacing: "-0.03em",
                lineHeight: 1.14,
                textWrap: "balance",
              }}
            >
              {title}
            </h2>
            <p className="mt-2.5 text-[15.5px] leading-[1.62] text-[#6e6e73] dark:text-[#a1a1a6]">
              {body}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <Link
              href={primary.href}
              className="inline-flex h-11 items-center gap-1.5 rounded-full bg-[#0071e3] px-5 text-[14px] font-medium text-white shadow-[0_8px_24px_-8px_rgba(0,113,227,0.55)] transition-colors hover:bg-[#0077ed] dark:bg-[#2997ff] dark:text-[#07070a] dark:hover:bg-[#40a3ff]"
            >
              {primary.label}
              <ChevronRight aria-hidden className="size-4 rtl:rotate-180" />
            </Link>
            {secondary && (
              <Link
                href={secondary.href}
                className="inline-flex h-11 items-center gap-1.5 rounded-full border border-black/[0.1] bg-white/85 px-5 text-[14px] font-medium text-[#1d1d1f] backdrop-blur-md transition-colors hover:bg-white dark:border-white/[0.14] dark:bg-white/[0.08] dark:text-[#f5f5f7] dark:hover:bg-white/[0.14]"
              >
                {secondary.label}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function JsonLd({ data }: { data: unknown[] | unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export type { Crumb, Pane };

export function Article({ children }: { children: ReactNode }) {
  return <main>{children}</main>;
}
