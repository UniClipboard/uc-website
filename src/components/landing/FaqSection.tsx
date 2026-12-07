import { ArrowUpRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { localePathPrefix } from "@/i18n/locale-meta";
import { getDocsHref } from "@/lib/docs-href";

import { BrandLogo } from "./BrandLogo";
import { FaqAccordion, type FaqItem } from "./FaqAccordion";

export async function FaqSection() {
  const t = await getTranslations("landing.faq");
  const locale = await getLocale();
  const docsHref = getDocsHref(locale);
  const items: FaqItem[] = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
    const item: FaqItem = {
      q: t(`item${i}.q`),
      a: t(`item${i}.a`),
    };
    if (i === 5) {
      const prefix = localePathPrefix(locale);
      item.cta = {
        label: t("item5.downloadCta"),
        href: `${prefix}/download`,
      };
    }
    return item;
  });

  return (
    <section
      id="faq"
      className="relative isolate overflow-hidden bg-[var(--bento-canvas)] py-[64px] md:py-[96px]"
    >
      <div className="landing-shell">
        <div className="grid items-start gap-8 md:grid-cols-12 md:gap-6">
          <div className="md:sticky md:top-24 md:col-span-5">
            <div className="bento-tile p-7 md:p-8">
              <p className="text-[13px] font-semibold tracking-[0.04em] text-[#0071e3] uppercase dark:text-[#2997ff]">
                {t("eyebrow")}
              </p>
              <h2
                className="mt-2.5 mb-6 text-[#1d1d1f] dark:text-[#f5f5f7]"
                style={{
                  fontSize: "clamp(1.85rem, 3.6vw, 2.55rem)",
                  fontWeight: 600,
                  letterSpacing: "-0.032em",
                  lineHeight: 1.1,
                }}
              >
                {t("title")}
              </h2>

              <div className="flex items-start gap-4 rounded-[20px] border border-[var(--bento-border)] bg-[var(--bento-tile-muted)] p-4.5">
                <div className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]">
                  <BrandLogo size={24} variant="glyph" />
                </div>
                <div className="text-[14px] leading-[1.55] text-[#6e6e73] dark:text-[#a1a1a6]">
                  <p>{t("docsHelpLede")}</p>
                  <a
                    href={docsHref}
                    className="mt-2 inline-flex items-center gap-1 font-medium text-[#0071e3] transition-opacity hover:opacity-80 dark:text-[#2997ff]"
                  >
                    <span>{t("docsHelpCta")}</span>
                    <ArrowUpRight className="size-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="relative md:col-span-7">
            <span
              id="faq-mobile"
              aria-hidden
              className="pointer-events-none absolute -top-24"
            />
            <FaqAccordion items={items} />
          </div>
        </div>
      </div>
    </section>
  );
}
