"use client";

import { Combobox } from "@base-ui/react/combobox";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";

import { items, type LocaleItem, useLocaleSwitch } from "./LangSwitcher";

export default function LangCombobox({ trigger }: { trigger: ReactElement }) {
  const t = useTranslations("languagePicker");
  const { current, recommended, articleDetail, switchTo } = useLocaleSwitch();

  return (
    <Combobox.Root<LocaleItem>
      defaultOpen
      items={items}
      value={current}
      itemToStringLabel={(item) =>
        `${item.nativeName} ${item.englishName} ${item.code}`
      }
      onValueChange={switchTo}
    >
      <Combobox.Trigger render={trigger} />
      <Combobox.Portal>
        <Combobox.Positioner
          side="bottom"
          align="end"
          sideOffset={8}
          collisionPadding={16}
          className="z-[100]"
        >
          <Combobox.Popup
            dir={current.dir}
            className="apple-surface w-[min(18rem,calc(100vw-2rem))] rounded-[20px] border border-black/[0.09] bg-white/90 p-2 text-[#1d1d1f] shadow-[0_20px_50px_-16px_rgba(0,0,0,0.22)] backdrop-blur-2xl dark:border-white/[0.14] dark:bg-[#1c1c1e]/92 dark:text-[#f5f5f7]"
          >
            <Combobox.Input
              aria-label={t("search")}
              placeholder={t("search")}
              className="mb-1.5 h-9 w-full rounded-[12px] border border-black/[0.08] bg-black/[0.03] px-3 text-base text-[#1d1d1f] transition-colors outline-none placeholder:text-[#86868b] focus:border-[#0071e3] sm:text-sm dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-[#f5f5f7] dark:focus:border-[#2997ff]"
            />
            <Combobox.Empty className="px-3 text-sm text-[#6e6e73] empty:hidden dark:text-[#a1a1a6] [&:not(:empty)]:py-3">
              {t("empty")}
            </Combobox.Empty>
            <Combobox.List className="max-h-[min(24rem,55dvh)] overflow-y-auto overscroll-contain">
              {(item: LocaleItem) => (
                <Combobox.Item
                  key={item.code}
                  value={item}
                  data-locale={item.code}
                  className="flex h-9 cursor-pointer items-center gap-2 rounded-[10px] px-2.5 text-start text-sm text-[#6e6e73] transition-colors data-[highlighted]:bg-black/[0.05] data-[highlighted]:text-[#1d1d1f] data-[selected]:font-medium data-[selected]:text-[#1d1d1f] dark:text-[#a1a1a6] dark:data-[highlighted]:bg-white/[0.08] dark:data-[highlighted]:text-white dark:data-[selected]:text-white"
                >
                  <bdi lang={item.inLanguage} className="shrink-0">
                    {item.nativeName}
                  </bdi>
                  {recommended.includes(item.code) && (
                    <span className="shrink-0 rounded-full bg-[#0071e3]/10 px-1.5 py-px text-[10px] leading-4 font-medium text-[#0071e3] dark:bg-[#2997ff]/15 dark:text-[#2997ff]">
                      {t("recommended")}
                    </span>
                  )}
                  <span
                    lang="en"
                    dir="ltr"
                    className="ms-auto min-w-0 truncate text-xs text-[#86868b]"
                  >
                    {item.englishName !== item.nativeName && item.englishName}
                  </span>
                  <span className="size-3.5 shrink-0">
                    <Combobox.ItemIndicator>
                      <Check
                        aria-hidden
                        className="size-3.5 text-[#0071e3] dark:text-[#2997ff]"
                      />
                    </Combobox.ItemIndicator>
                  </span>
                </Combobox.Item>
              )}
            </Combobox.List>
            {articleDetail && (
              <p className="mt-1.5 border-t border-black/[0.06] px-2.5 pt-2 pb-1 text-xs text-[#6e6e73] dark:border-white/[0.08] dark:text-[#a1a1a6]">
                {t("articleAvailability")}
              </p>
            )}
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}
