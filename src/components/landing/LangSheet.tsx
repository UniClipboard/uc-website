"use client";

import { Drawer } from "@base-ui/react/drawer";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import {
  ArticleAvailability,
  LangGroupLabel,
  LangOption,
  optionClassName,
} from "./LangOptions";
import { useLocaleSwitch } from "./LangSwitcher";

/** Keep the mobile list keyboard-free so more languages fit on screen. */
export default function LangSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("languagePicker");
  const { current, groups, articleDetail, switchTo } = useLocaleSwitch();
  // This component mounts already requested-open (it is lazy-loaded on the
  // first tap). Render one closed frame first so the enter transition runs.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <Drawer.Root open={open && mounted} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Backdrop className="fixed inset-0 z-[100] bg-black opacity-[calc(0.5*(1-var(--drawer-swipe-progress,0)))] transition-opacity duration-300 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none" />
        <Drawer.Viewport className="fixed inset-0 z-[100] flex items-end justify-center">
          <Drawer.Popup
            dir={current.dir}
            className="apple-surface flex max-h-[88dvh] w-full [transform:translateY(var(--drawer-swipe-movement-y,0px))] flex-col rounded-t-[26px] border-t border-[var(--apple-hairline-strong)] bg-[var(--apple-elevated)] pb-[max(12px,env(safe-area-inset-bottom))] shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] data-[ending-style]:[transform:translateY(100%)] data-[starting-style]:[transform:translateY(100%)] data-[swiping]:duration-0 motion-reduce:transition-none"
          >
            <div
              aria-hidden
              className="mx-auto mt-2.5 h-1 w-9 shrink-0 rounded-full bg-current/20"
            />
            <div className="flex shrink-0 items-center justify-between border-b border-[var(--apple-hairline)] ps-5 pe-3 pt-1 pb-2">
              <Drawer.Title className="text-lg font-semibold">
                {t("label")}
              </Drawer.Title>
              <Drawer.Close
                aria-label={t("close")}
                className="flex size-10 cursor-pointer items-center justify-center rounded-full text-[var(--apple-ink-secondary)] focus-visible:outline-[var(--apple-blue)]"
              >
                <X
                  aria-hidden
                  className="size-8 rounded-full bg-current/8 p-2"
                />
              </Drawer.Close>
            </div>
            <Drawer.Content className="min-h-0 overflow-y-auto overscroll-contain px-2 pt-2 [scrollbar-width:thin]">
              {groups.map((group) => (
                <section key={group.label} className="mt-2 first:mt-0">
                  {(group.label === "recommended" || groups.length > 1) && (
                    <h3>
                      <LangGroupLabel label={group.label} />
                    </h3>
                  )}
                  <ul>
                    {group.items.map((item) => {
                      const selected = item === current;
                      return (
                        <li key={item.code}>
                          <button
                            type="button"
                            data-locale={item.code}
                            aria-current={selected ? "true" : undefined}
                            onClick={() => {
                              onOpenChange(false);
                              switchTo(item);
                            }}
                            className={optionClassName(selected)}
                          >
                            <LangOption item={item} selected={selected} />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
              {articleDetail && <ArticleAvailability />}
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
