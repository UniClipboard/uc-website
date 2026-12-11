import { getLocale, getTranslations } from "next-intl/server";

import { type QaItem } from "@/components/faq/QaAccordion";
import { QaSection } from "@/components/faq/QaSection";
import { localePathPrefix } from "@/i18n/locale-meta";
import { getDocsHref } from "@/lib/docs-href";

const HASH_TO_INDEX: Record<string, number> = {
  "#faq-mobile": 4,
};

export async function FaqSection() {
  const t = await getTranslations("landing.faq");
  const locale = await getLocale();
  const docsHref = getDocsHref(locale);
  const items: QaItem[] = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
    const item: QaItem = {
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
    <QaSection
      id="faq"
      eyebrow={t("eyebrow")}
      title={t("title")}
      items={items}
      anchors={["faq-mobile"]}
      hashMap={HASH_TO_INDEX}
      docsHelp={{
        lede: t("docsHelpLede"),
        ctaLabel: t("docsHelpCta"),
        href: docsHref,
      }}
      className="bg-[var(--bento-canvas)] py-[64px] md:py-[96px]"
    />
  );
}
