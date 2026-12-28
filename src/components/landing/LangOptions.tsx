import { Check, Languages, Monitor } from "lucide-react";
import { useTranslations } from "next-intl";

import type { LocaleGroup, LocaleItem } from "./LangSwitcher";

export function LangGroupLabel({ label }: { label: LocaleGroup["label"] }) {
  const t = useTranslations("languagePicker");
  const Icon = label === "recommended" ? Monitor : Languages;

  return (
    <span className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-[var(--apple-ink-secondary)] after:h-px after:flex-1 after:bg-[var(--apple-hairline)]">
      <Icon aria-hidden className="size-3.5 shrink-0" />
      {t(label)}
    </span>
  );
}

export function optionClassName(selected: boolean) {
  const state = selected
    ? "bg-[#0071e3]/10 text-[#005fbe] data-[highlighted]:bg-[#0071e3]/15 dark:bg-[#2997ff]/15 dark:text-[#75bbff] dark:data-[highlighted]:bg-[#2997ff]/25"
    : "active:bg-current/10 data-[highlighted]:bg-current/[0.055]";
  return `flex min-h-12 w-full cursor-pointer flex-wrap items-center justify-between gap-x-2 rounded-xl px-3 py-1.5 text-start text-[15px] transition-colors duration-100 focus-visible:-outline-offset-2 focus-visible:outline-[var(--apple-blue)] sm:min-h-9 sm:rounded-[10px] sm:text-sm motion-reduce:transition-none ${state}`;
}

export function LangOption({
  item,
  selected,
}: {
  item: LocaleItem;
  selected: boolean;
}) {
  return (
    <>
      <span className="inline-flex items-center gap-2">
        <bdi lang={item.inLanguage} className="font-medium">
          {item.nativeName}
        </bdi>
        {selected && (
          <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-[#0071e3] text-white dark:bg-[#2997ff] dark:text-[#101014]">
            <Check aria-hidden className="size-3" strokeWidth={3} />
          </span>
        )}
      </span>
      {item.englishName !== item.nativeName && (
        <span
          lang="en"
          dir="ltr"
          className={`text-xs leading-5 ${selected ? "text-[#355d86] dark:text-[#a4cfff]" : "text-[var(--apple-ink-secondary)]"}`}
        >
          {item.englishName}
        </span>
      )}
    </>
  );
}

export function ArticleAvailability() {
  const t = useTranslations("languagePicker");
  return (
    <p className="shrink-0 border-t border-[var(--apple-hairline)] px-5 py-3 text-xs leading-relaxed text-[var(--apple-ink-secondary)]">
      {t("articleAvailability")}
    </p>
  );
}
