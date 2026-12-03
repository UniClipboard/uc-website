import { getLocale, getTranslations } from "next-intl/server";

import { localePathPrefix } from "@/i18n/locale-meta";
import { getDocsHref } from "@/lib/docs-href";

import { BrandLogo } from "./BrandLogo";
import { FaqAccordion, type FaqItem } from "./FaqAccordion";
import { PixelArrowUpRight } from "./PixelArt";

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
    <section id="faq" className="bg-background py-[100px]">
      <div className="landing-shell">
        <div className="grid items-start gap-10 md:grid-cols-[1.1fr_1.7fr] md:gap-14">
          <div>
            <p className="landing-kicker">{t("eyebrow")}</p>
            <h2
              className="text-foreground mt-4 mb-6"
              style={{
                fontSize: "clamp(2rem, 3.6vw, 2.5rem)",
                fontWeight: 700,
                letterSpacing: "-0.025em",
                lineHeight: 1.12,
              }}
            >
              {t("title")}
            </h2>
            <div className="pixel-box-soft bg-card mt-5 flex items-start gap-3.5 p-4">
              <div className="pixel-box-soft bg-background shrink-0 p-[2px]">
                <BrandLogo size={32} blink />
              </div>
              <p className="text-muted-foreground text-[13.5px] leading-relaxed">
                {t("docsHelpLede")}{" "}
                <a
                  href={docsHref}
                  className="text-foreground hover:bg-bg2 mt-1 inline-flex items-center gap-1 underline decoration-dashed underline-offset-4 transition-none"
                >
                  <span>{t("docsHelpCta")}</span>
                  <PixelArrowUpRight size={12} />
                </a>
              </p>
            </div>
          </div>
          <div className="relative">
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
