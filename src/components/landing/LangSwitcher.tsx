"use client";

import { ChevronDown, Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { lazy, Suspense, useEffect, useState } from "react";

import { browserLocales } from "@/i18n/browser-locales";
import { isLocale, localeMeta, localePathPrefix } from "@/i18n/locale-meta";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { isArticleLocale } from "@/lib/article-locales";

export const items = routing.locales.map((code) => ({
  code,
  ...localeMeta[code],
}));
export type LocaleItem = (typeof items)[number];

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
    if (pathname === "/" && item.code === routing.defaultLocale && hash) {
      window.location.replace(`/${item.code}${search}${hash}`);
      return;
    }
    const target =
      articleDetail && !isArticleLocale(item.code)
        ? `/${pathname.split("/")[1]}`
        : pathname;
    router.replace(`${target}${search}${hash}`, { locale: item.code });
  };

  return { locale, current, recommended, articleDetail, switchTo };
}

const loadLangCombobox = () => import("./LangCombobox");
const LangCombobox = lazy(loadLangCombobox);

export function LangSwitcher({ className }: { className?: string }) {
  const t = useTranslations("languagePicker");
  const locale = useLocale();
  const current = items.find((item) => item.code === locale) ?? items[0];
  const [requested, setRequested] = useState(false);
  const trigger = (
    <button
      type="button"
      data-testid="language-trigger"
      aria-label={t("label")}
      className={`inline-flex h-8 max-w-44 cursor-pointer items-center gap-1.5 rounded-full border border-black/[0.07] bg-black/[0.03] px-3 text-xs font-medium text-[#1d1d1f] transition-colors hover:bg-black/[0.07] data-[popup-open]:bg-black/[0.08] dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-[#f5f5f7] dark:hover:bg-white/[0.12] dark:data-[popup-open]:bg-white/[0.14] ${className ?? ""}`}
      aria-haspopup="dialog"
      onPointerEnter={loadLangCombobox}
      onFocus={loadLangCombobox}
      onClick={() => setRequested(true)}
      onKeyDown={(event) => {
        if (
          !requested &&
          (event.key === "ArrowDown" || event.key === "ArrowUp")
        ) {
          event.preventDefault();
          setRequested(true);
        }
      }}
    >
      <Globe aria-hidden className="size-3.5 shrink-0" />
      <bdi className="truncate">{current.nativeName}</bdi>
      <ChevronDown
        aria-hidden
        className="size-3 shrink-0 transition-transform in-data-[popup-open]:rotate-180"
      />
    </button>
  );

  return (
    <Suspense fallback={trigger}>
      {requested ? <LangCombobox trigger={trigger} /> : trigger}
    </Suspense>
  );
}

const LangSheet = lazy(() => import("./LangSheet"));
const preloadLangSheet = () => {
  void import("./LangSheet");
};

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
