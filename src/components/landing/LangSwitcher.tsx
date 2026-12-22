"use client";

import { Combobox } from "@base-ui/react/combobox";
import { Check, ChevronDown, Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { lazy, Suspense, useEffect, useState } from "react";

import { isLocale, localeMeta, localePathPrefix } from "@/i18n/locale-meta";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { isArticleLocale } from "@/lib/article-content";

export const items = routing.locales.map((code) => ({
  code,
  ...localeMeta[code],
}));
export type LocaleItem = (typeof items)[number];

function browserLocales() {
  const languages = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];
  return languages.flatMap((language) => {
    const tag = language.toLowerCase();
    const base = tag.split("-")[0];
    const alias = /^zh-(tw|hk|mo|hant)(-|$)/.test(tag)
      ? "zh-TW"
      : base === "pt"
        ? "pt-BR"
        : base;
    const match =
      items.find(
        (item) =>
          item.inLanguage.toLowerCase() === tag ||
          item.code.toLowerCase() === tag,
      ) ?? items.find((item) => item.code === alias);
    return match ? [match.code] : [];
  });
}

// Keep the shared, static home response independent of the visitor. Only the
// unprefixed home may detect a locale, and detection never writes a preference.
export function HomeLocaleRedirect() {
  useEffect(() => {
    const { pathname, search, hash } = window.location;
    if (pathname !== "/") return;
    const saved = document.cookie.match(/(?:^|;\s*)NEXT_LOCALE=([^;]+)/)?.[1];
    const locale = saved && isLocale(saved) ? saved : browserLocales()[0];
    if (locale && locale !== routing.defaultLocale) {
      window.location.replace(`${localePathPrefix(locale)}${search}${hash}`);
    }
  }, []);
  return null;
}

/** Current locale, browser-recommended locales, and a navigate-to-locale action. */
export function useLocaleSwitch() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [recommended, setRecommended] = useState<string[]>([]);
  const current = items.find((item) => item.code === locale) ?? items[0];

  useEffect(() => {
    setRecommended(browserLocales());
  }, []);

  const articleDetail = /^\/(blog|compare|use-cases)\/.+/.test(pathname);

  const switchTo = (item: LocaleItem | null) => {
    if (!item || item.code === locale) return;
    const { search, hash } = window.location;
    // The client router drops the fragment on next-intl's /en -> / redirect.
    // A browser navigation inherits it and keeps next-intl's locale cookie.
    if (pathname === "/" && item.code === routing.defaultLocale && hash) {
      window.location.replace(`/${item.code}${search}${hash}`);
      return;
    }
    // Detail translations only exist in the content locales. Keep users in
    // the same section and show its availability notice instead of a 404.
    const target =
      articleDetail && !isArticleLocale(item.code)
        ? `/${pathname.split("/")[1]}`
        : pathname;
    router.replace(`${target}${search}${hash}`, { locale: item.code });
  };

  return { locale, current, recommended, articleDetail, switchTo };
}

export function LangSwitcher({ className }: { className?: string }) {
  const t = useTranslations("languagePicker");
  const { current, recommended, articleDetail, switchTo } = useLocaleSwitch();

  return (
    <Combobox.Root<LocaleItem>
      items={items}
      value={current}
      itemToStringLabel={(item) =>
        `${item.nativeName} ${item.englishName} ${item.code}`
      }
      onValueChange={switchTo}
    >
      <Combobox.Trigger
        data-testid="language-trigger"
        aria-label={t("label")}
        className={`inline-flex h-8 max-w-44 cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.07] bg-black/[0.03] px-3 text-xs font-medium text-[#1d1d1f] transition-colors hover:bg-black/[0.07] data-[popup-open]:bg-black/[0.08] dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-[#f5f5f7] dark:hover:bg-white/[0.12] dark:data-[popup-open]:bg-white/[0.14] ${className ?? ""}`}
      >
        <Globe aria-hidden className="size-3.5 shrink-0" />
        <bdi className="truncate">{current.nativeName}</bdi>
        <ChevronDown
          aria-hidden
          className="size-3 shrink-0 transition-transform in-data-[popup-open]:rotate-180"
        />
      </Combobox.Trigger>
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

// The bottom sheet (Base UI Drawer) is ~17 kB that every page would otherwise
// ship in its first load, so it is only fetched when first needed.
const LangSheet = lazy(() => import("./LangSheet"));
const preloadLangSheet = () => {
  void import("./LangSheet");
};

/**
 * Mobile language button. The sheet it opens loads on first use; preloading
 * starts on pointer-down so the chunk is usually ready by the click.
 */
export function LangSheetButton() {
  const t = useTranslations("languagePicker");
  const locale = useLocale();
  const current = items.find((item) => item.code === locale) ?? items[0];
  const [requested, setRequested] = useState(false);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        data-testid="language-sheet-trigger"
        aria-label={`${t("label")}: ${current.nativeName}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onPointerDown={preloadLangSheet}
        onClick={() => {
          setRequested(true);
          setOpen(true);
        }}
        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.07] bg-black/[0.03] px-3 text-xs font-medium text-[#1d1d1f] transition-colors hover:bg-black/[0.07] dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-[#f5f5f7] dark:hover:bg-white/[0.12]"
      >
        <Globe aria-hidden className="size-3.5 shrink-0" />
        <span dir="ltr">{current.label}</span>
      </button>
      {requested && (
        <Suspense fallback={null}>
          <LangSheet open={open} onOpenChange={setOpen} />
        </Suspense>
      )}
    </>
  );
}
