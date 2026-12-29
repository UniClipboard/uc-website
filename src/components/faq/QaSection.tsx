import { ArrowUpRight } from "lucide-react";

import { BrandLogo } from "@/components/landing/BrandLogo";
import { cn } from "@/lib/utils";

import { QaAccordion, type QaItem } from "./QaAccordion";

export type QaDocsHelp = {
  lede: string;
  ctaLabel: string;
  href: string;
  blinkLogo?: boolean;
};

export type QaSectionProps = {
  id?: string;
  eyebrow: string;
  title: string;
  items: QaItem[];
  docsHelp?: QaDocsHelp;
  /** Optional invisible anchor IDs placed at the top of the accordion column (e.g. `["faq-mobile"]`). */
  anchors?: string[];
  /** Optional URL hash -> item index map passed to QaAccordion. */
  hashMap?: Record<string, number>;
  /** Index of the item open by default. Pass `null` to start all closed. Default: `0`. */
  defaultOpenIndex?: number | null;
  /** Optional section classes (e.g. vertical padding / background). */
  className?: string;
};

export function QaSection({
  id,
  eyebrow,
  title,
  items,
  docsHelp,
  anchors,
  hashMap,
  defaultOpenIndex = 0,
  className,
}: QaSectionProps) {
  if (items.length === 0) return null;

  return (
    <section
      id={id}
      className={cn("relative isolate overflow-hidden", className)}
    >
      <div className="landing-shell">
        <div className="grid items-start gap-8 md:grid-cols-12 md:gap-6">
          <div className="md:sticky md:top-24 md:col-span-5">
            <div className="bento-tile p-7 md:p-8">
              <p className="text-[13px] font-semibold tracking-[0.04em] text-[#0071e3] uppercase dark:text-[#2997ff]">
                {eyebrow}
              </p>
              <h2
                className={cn(
                  "mt-2.5 text-[#1d1d1f] dark:text-[#f5f5f7]",
                  docsHelp && "mb-6",
                )}
                style={{
                  fontSize: "clamp(1.75rem, 3.4vw, 2.45rem)",
                  fontWeight: 600,
                  letterSpacing: "-0.032em",
                  lineHeight: 1.1,
                  textWrap: "balance",
                }}
              >
                {title}
              </h2>

              {docsHelp && (
                <div className="flex items-start gap-4 rounded-[20px] border border-[var(--bento-border)] bg-[var(--bento-tile-muted)] p-4.5">
                  <div className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]">
                    <BrandLogo
                      size={24}
                      variant="glyph"
                      blink={docsHelp.blinkLogo}
                    />
                  </div>
                  <div className="text-[14px] leading-[1.55] text-[#6e6e73] dark:text-[#a1a1a6]">
                    <p>{docsHelp.lede}</p>
                    <a
                      href={docsHelp.href}
                      className="mt-2 inline-flex items-center gap-1 font-medium text-[var(--apple-blue)] transition-opacity hover:opacity-80 dark:text-[#2997ff]"
                    >
                      <span>{docsHelp.ctaLabel}</span>
                      <ArrowUpRight className="size-3.5" aria-hidden />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="relative md:col-span-7">
            {anchors?.map((anchorId) => (
              <span
                key={anchorId}
                id={anchorId}
                aria-hidden
                className="pointer-events-none absolute -top-24"
              />
            ))}

            {/* Soft ambient light field & optical grid behind the tiles so WebGL2 liquid glass refracts visible depth */}
            <div className="relative isolate overflow-hidden rounded-[28px] border border-[var(--bento-border)] bg-[var(--bento-tile-muted)]/60 p-3 sm:p-4 md:p-5">
              <div
                aria-hidden
                className="apple-glass-stage pointer-events-none absolute inset-0 -z-20"
              />
              <div
                aria-hidden
                className="apple-optical-grid pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_85%_80%_at_50%_50%,black_30%,transparent_100%)] opacity-75"
              />
              <QaAccordion
                items={items}
                hashMap={hashMap}
                defaultOpenIndex={defaultOpenIndex}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
