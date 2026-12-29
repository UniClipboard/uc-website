"use client";

import { ChevronDown, Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { lazy, Suspense, useEffect, useState } from "react";

import { browserLocales } from "@/i18n/browser-locales";
import { isLocale, localeMeta, localePathPrefix } from "@/i18n/locale-meta";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { isArticleLocale } from "@/lib/article-locales";

const items = routing.locales.map((code) => ({
  code,
  ...localeMeta[code],
}));
export type LocaleItem = (typeof items)[number];
export type LocaleGroup = {
  label: "recommended" | "other";
  items: LocaleItem[];
};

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
  const current = items.find((item) => item.code === locale) ?? items[0];

  // Both pickers mount on user intent. Resolve preferences before the first
  // open frame so the options don't move under the pointer.
  const [groups] = useState(() => {
    const preferred = new Set(browserLocales());
    const sections: LocaleGroup[] = [
      {
        label: "recommended",
        items: items.filter((item) => preferred.has(item.code)),
      },
      {
        label: "other",
        items: items.filter((item) => !preferred.has(item.code)),
      },
    ];
    return sections.filter((group) => group.items.length > 0);
  });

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

  return { current, groups, articleDetail, switchTo };
}

const triggerClassName =
  "inline-flex h-8 max-w-44 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--apple-hairline)] bg-current/[0.035] px-3 text-xs font-semibold transition-colors hover:bg-current/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--apple-blue)] aria-expanded:border-[#0071e3]/25 aria-expanded:bg-[#0071e3]/10 aria-expanded:text-[#0062c6] dark:bg-white/[0.06] dark:hover:bg-white/[0.12] dark:aria-expanded:border-[#2997ff]/35 dark:aria-expanded:bg-[#2997ff]/15 dark:aria-expanded:text-[#74baff]";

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
      aria-label={`${t("label")}: ${current.nativeName}`}
      className={`${triggerClassName} ${className ?? ""}`}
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
      <bdi lang={current.inLanguage} className="truncate">
        {current.nativeName}
      </bdi>
      <ChevronDown
        aria-hidden
        className="size-3 shrink-0 transition-transform in-data-[popup-open]:rotate-180 motion-reduce:transition-none"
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
        className={triggerClassName}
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
