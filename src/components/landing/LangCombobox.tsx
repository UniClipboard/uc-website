"use client";

import { Combobox } from "@base-ui/react/combobox";
import { Search, SearchX, X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";

import {
  ArticleAvailability,
  LangGroupLabel,
  LangOption,
  optionClassName,
} from "./LangOptions";
import {
  type LocaleGroup,
  type LocaleItem,
  useLocaleSwitch,
} from "./LangSwitcher";

export default function LangCombobox({ trigger }: { trigger: ReactElement }) {
  const t = useTranslations("languagePicker");
  const { current, groups, articleDetail, switchTo } = useLocaleSwitch();

  return (
    <Combobox.Root<LocaleItem>
      defaultOpen
      items={groups}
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
          sideOffset={10}
          collisionPadding={12}
          className="z-[100]"
        >
          <Combobox.Popup
            dir={current.dir}
            aria-label={t("label")}
            className="apple-surface flex max-h-[var(--available-height)] w-[min(22rem,var(--available-width))] origin-[var(--transform-origin)] flex-col overflow-hidden rounded-[20px] border border-[var(--apple-hairline-strong)] bg-[var(--apple-elevated)] shadow-[0_4px_12px_rgba(0,0,0,0.06),0_20px_52px_-14px_rgba(0,0,0,0.24)] transition-[opacity,scale] duration-150 ease-out data-[ending-style]:scale-98 data-[ending-style]:opacity-0 data-[starting-style]:scale-98 data-[starting-style]:opacity-0 motion-reduce:transition-none dark:shadow-[0_20px_52px_-14px_rgba(0,0,0,0.7)]"
          >
            <div className="flex h-13 shrink-0 items-center gap-2.5 border-b border-[var(--apple-hairline)] px-4 text-[var(--apple-ink-secondary)] focus-within:[&>svg]:text-[var(--apple-blue)]">
              <Search aria-hidden className="size-4 shrink-0" />
              <Combobox.Input
                aria-label={t("search")}
                placeholder={t("search")}
                className="peer h-full min-w-0 flex-1 text-sm text-[var(--apple-ink)] caret-[var(--apple-blue)] outline-none placeholder:text-[var(--apple-ink-secondary)]"
              />
              <kbd
                aria-hidden
                dir="ltr"
                className="hidden rounded-md border border-[var(--apple-hairline-strong)] px-1.5 font-sans text-[11px] leading-5 peer-placeholder-shown:block"
              >
                Esc
              </kbd>
              <Combobox.Clear
                aria-label={t("clearSearch")}
                className="flex size-6 cursor-pointer items-center justify-center rounded-full bg-current/8 peer-placeholder-shown:hidden hover:bg-current/15"
              >
                <X aria-hidden className="size-3.5" />
              </Combobox.Clear>
            </div>
            <Combobox.Empty className="flex items-center justify-center gap-2 text-sm text-[var(--apple-ink-secondary)] [&:not(:empty)]:py-8">
              <SearchX aria-hidden className="size-4" />
              {t("empty")}
            </Combobox.Empty>
            <Combobox.List
              aria-label={t("label")}
              className="min-h-0 overflow-y-auto overscroll-contain p-2 [scrollbar-color:var(--apple-hairline-strong)_transparent] [scrollbar-width:thin] data-empty:hidden"
            >
              {(group: LocaleGroup) => (
                <Combobox.Group
                  key={group.label}
                  items={group.items}
                  className="group mt-1 first:mt-0"
                >
                  <Combobox.GroupLabel
                    className={
                      group.label === "other" ? "group-only:hidden" : undefined
                    }
                  >
                    <LangGroupLabel label={group.label} />
                  </Combobox.GroupLabel>
                  <Combobox.Collection>
                    {(item: LocaleItem) => (
                      <Combobox.Item
                        key={item.code}
                        value={item}
                        data-locale={item.code}
                        className={optionClassName(item === current)}
                      >
                        <LangOption item={item} selected={item === current} />
                      </Combobox.Item>
                    )}
                  </Combobox.Collection>
                </Combobox.Group>
              )}
            </Combobox.List>
            {articleDetail && <ArticleAvailability />}
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}
