"use client";

import {
  ArrowDown,
  ArrowUpRight,
  ChevronDown,
  Download,
  FileText,
  Github,
  Menu,
  Scale,
  Sparkles,
  X,
} from "lucide-react";
import { useLinkStatus } from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";

import { Icons } from "@/components/icons";
import { BrandLogo } from "@/components/landing/BrandLogo";
import {
  LangSheetButton,
  LangSwitcher,
} from "@/components/landing/LangSwitcher";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { Link } from "@/i18n/intent-link";
import { usePathname } from "@/i18n/navigation";
import { getDocsHref } from "@/lib/docs-href";
import { getTryHref, trySiteUrl } from "@/lib/try-site";

function NavLinkPending() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return (
    <span
      aria-hidden
      className="ms-1.5 inline-block size-1.5 animate-pulse rounded-full bg-current align-middle"
    />
  );
}

type FeatureMenu = {
  label: string;
  items: { href: string; label: string }[];
};

export function Navigation({ featureMenu }: { featureMenu?: FeatureMenu }) {
  const t = useTranslations("landing.navigation");
  const { theme, setTheme } = useTheme();
  const locale = useLocale();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdown, setDropdown] = useState<"features" | "resources" | null>(
    null,
  );
  const resourcesOpen = dropdown === "resources";
  const dropdownRef = useRef<HTMLDivElement>(null);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setDropdown(null);
  }, [pathname]);

  useEffect(() => {
    if (!dropdown) return;
    const onOutside = (event: Event) => {
      if (
        event.target instanceof Node &&
        !dropdownRef.current?.contains(event.target)
      ) {
        setDropdown(null);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        dropdownRef.current
          ?.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')
          ?.focus();
        setDropdown(null);
      }
    };
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [dropdown]);

  useEffect(() => {
    if (!menuOpen) return;
    const desktop = window.matchMedia("(min-width: 70rem)");
    const landscape = window.matchMedia("(orientation: landscape)");
    const close = () => setMenuOpen(false);
    const onOutside = (event: Event) => {
      if (
        event.target instanceof Node &&
        !menuRef.current?.contains(event.target) &&
        !menuToggleRef.current?.contains(event.target)
      ) {
        close();
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
      menuToggleRef.current?.focus();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menuRef.current?.focus({ preventScroll: true });
    desktop.addEventListener("change", close);
    landscape.addEventListener("change", close);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    return () => {
      document.body.style.overflow = previousOverflow;
      desktop.removeEventListener("change", close);
      landscape.removeEventListener("change", close);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
    };
  }, [menuOpen]);

  const themeOrder = ["system", "light", "dark"] as const;
  type ThemeChoice = (typeof themeOrder)[number];
  const currentTheme: ThemeChoice =
    theme === "light" || theme === "dark" ? theme : "system";
  const nextTheme: ThemeChoice =
    themeOrder[(themeOrder.indexOf(currentTheme) + 1) % themeOrder.length];
  const themeLabels: Record<ThemeChoice, string> = {
    system: t("themeSystem"),
    light: t("themeLight"),
    dark: t("themeDark"),
  };
  const themeIcon = !mounted ? null : currentTheme === "system" ? (
    <Icons.monitor className="size-[14px]" />
  ) : currentTheme === "dark" ? (
    <Icons.moon className="size-[14px]" />
  ) : (
    <Icons.sun className="size-[14px]" />
  );

  const resourceItems = [
    {
      href: "/blog",
      label: t("blog"),
      desc: t("blogDesc"),
      matchPrefix: "/blog",
      icon: FileText,
    },
    {
      href: "/compare",
      label: t("compare"),
      desc: t("compareDesc"),
      matchPrefix: "/compare",
      icon: Scale,
    },
    {
      href: "/use-cases",
      label: t("useCases"),
      desc: t("useCasesDesc"),
      matchPrefix: "/use-cases",
      icon: Sparkles,
    },
  ];

  const primaryItems: {
    href: string;
    label: string;
    matchPrefix: string;
    external?: boolean;
    /** Skip viewport prefetch; see the /try entry. */
    noPrefetch?: boolean;
  }[] = [
    // Not prefetched: fetching the /try route while the home page is still
    // painting measurably delayed the home LCP.
    {
      href: getTryHref(locale),
      label: t("try"),
      matchPrefix: "/try",
      noPrefetch: true,
      external: !!trySiteUrl,
    },
    {
      href: getDocsHref(locale),
      label: t("docs"),
      matchPrefix: "/docs",
      external: true,
    },
    { href: "/changelog", label: t("changelog"), matchPrefix: "/changelog" },
    { href: "/sponsor", label: t("sponsor"), matchPrefix: "/sponsor" },
  ];

  const mobileNavItems: {
    href: string;
    label: string;
    matchPrefix: string;
    external?: boolean;
    noPrefetch?: boolean;
  }[] = [
    primaryItems[0],
    primaryItems[1],
    ...resourceItems.map(({ href, label, matchPrefix }) => ({
      href,
      label,
      matchPrefix,
    })),
    primaryItems[2],
    primaryItems[3],
  ];

  const isItemActive = (matchPrefix: string) =>
    pathname === matchPrefix || pathname.startsWith(`${matchPrefix}/`);

  const resourcesActive = resourceItems.some((item) =>
    isItemActive(item.matchPrefix),
  );

  const desktopPillClass = (active: boolean) =>
    active
      ? "inline-flex items-center gap-1 rounded-full bg-white px-2 py-1.5 font-medium whitespace-nowrap text-[#1d1d1f] shadow-[0_1px_3px_rgba(0,0,0,0.1)] transition-all xl:px-3 dark:bg-white/[0.16] dark:text-white"
      : "inline-flex items-center gap-1 rounded-full px-2 py-1.5 font-medium whitespace-nowrap text-[#6e6e73] transition-colors hover:text-[#1d1d1f] xl:px-3 dark:text-[#a1a1a6] dark:hover:text-white";

  const featureLinks = featureMenu?.items.map(({ href, label }) => (
    <a
      key={href}
      href={href}
      onClick={() => {
        setDropdown(null);
        setMenuOpen(false);
      }}
      className="group flex min-h-11 items-center justify-between gap-4 rounded-xl px-3 py-2 text-sm font-medium hover:bg-black/5 hover:text-[#0064cc] focus-visible:outline-2 focus-visible:outline-[#0064cc] dark:hover:bg-white/10 dark:hover:text-[#9dc7ff]"
    >
      {label}
      <ArrowDown
        aria-hidden
        className="size-4 shrink-0 opacity-60 group-hover:opacity-100"
      />
    </a>
  ));

  const renderDesktopLink = (item: (typeof primaryItems)[number]) => {
    const active = isItemActive(item.matchPrefix);
    if (item.external) {
      return (
        <a
          key={item.href}
          href={item.href}
          className={desktopPillClass(active)}
          aria-current={active ? "page" : undefined}
        >
          {item.label}
        </a>
      );
    }
    return (
      <Link
        key={item.href}
        href={item.href}
        prefetch={item.noPrefetch ? false : undefined}
        className={desktopPillClass(active)}
        aria-current={active ? "page" : undefined}
      >
        {item.label}
        <NavLinkPending />
      </Link>
    );
  };

  return (
    <header className="apple-surface pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5">
      <nav
        className={`pointer-events-auto mx-auto flex items-center justify-between rounded-full border transition-all duration-300 ease-out min-[70rem]:min-w-fit min-[70rem]:gap-2 ${
          scrolled
            ? "h-[52px] max-w-[1040px] border-black/[0.09] bg-white/82 px-2.5 shadow-[0_14px_40px_-14px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-2xl backdrop-saturate-180 dark:border-white/[0.14] dark:bg-[#111114]/82 dark:shadow-[0_18px_48px_-14px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.09)]"
            : "h-[58px] max-w-[1160px] border-black/[0.07] bg-white/70 px-3 shadow-[0_8px_28px_-12px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-xl backdrop-saturate-150 dark:border-white/[0.11] dark:bg-[#111114]/70 dark:shadow-[0_10px_34px_-12px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.07)]"
        }`}
      >
        {/* Brand */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-full py-1 ps-1 pe-2.5"
        >
          <span className="inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#1d1d1f] text-white shadow-[0_2px_6px_rgba(0,0,0,0.18)] transition-transform duration-200 group-hover:scale-105 dark:bg-white dark:text-[#1d1d1f]">
            <BrandLogo size={18} variant="glyph" blink />
          </span>
          <span className="text-[16px] font-semibold tracking-[-0.025em] text-[#1d1d1f] dark:text-[#f5f5f7]">
            Unic
          </span>
        </Link>

        {/* Center Floating Pill */}
        <div
          ref={dropdownRef}
          className="relative hidden items-center gap-0.5 rounded-full bg-black/[0.035] p-1 text-[13px] min-[70rem]:flex min-[70rem]:max-[72rem]:text-xs dark:bg-white/[0.06]"
        >
          {featureMenu && (
            <div className="relative">
              <button
                type="button"
                aria-expanded={dropdown === "features"}
                onClick={() =>
                  setDropdown(dropdown === "features" ? null : "features")
                }
                className={`cursor-pointer ${desktopPillClass(dropdown === "features")}`}
              >
                {featureMenu.label}
                <ChevronDown
                  aria-hidden
                  className={`size-3 transition-transform ${dropdown === "features" ? "rotate-180" : ""}`}
                />
              </button>
              {dropdown === "features" && (
                <div className="absolute start-0 top-full z-50 mt-3 max-h-[calc(100dvh-5.5rem)] w-64 overflow-y-auto rounded-[20px] border border-black/10 bg-white p-2 text-[#1d1d1f] shadow-[0_16px_44px_-12px_rgba(0,0,0,0.2)] dark:border-white/10 dark:bg-[#18181b] dark:text-[#f5f5f7]">
                  {featureLinks}
                </div>
              )}
            </div>
          )}
          {renderDesktopLink(primaryItems[0])}
          {renderDesktopLink(primaryItems[1])}

          <button
            type="button"
            data-testid="resources-trigger"
            aria-haspopup="menu"
            aria-expanded={resourcesOpen}
            onClick={() => setDropdown(resourcesOpen ? null : "resources")}
            className={`cursor-pointer ${desktopPillClass(resourcesActive || resourcesOpen)}`}
          >
            <span>{t("resources")}</span>
            <ChevronDown
              aria-hidden
              className={`size-3 transition-transform duration-200 ${resourcesOpen ? "rotate-180" : ""}`}
            />
          </button>

          {renderDesktopLink(primaryItems[2])}
          {renderDesktopLink(primaryItems[3])}

          {resourcesOpen && (
            <div
              role="menu"
              className="absolute top-full left-1/2 z-50 mt-2.5 w-[310px] -translate-x-1/2 rounded-[22px] border border-black/[0.08] bg-white/92 p-2 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.22)] backdrop-blur-2xl dark:border-white/[0.12] dark:bg-[#18181b]/92"
            >
              {resourceItems.map((item) => {
                const Icon = item.icon;
                const active = isItemActive(item.matchPrefix);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDropdown(null)}
                    aria-current={active ? "page" : undefined}
                    className={`group flex items-start gap-3 rounded-[14px] px-3 py-2.5 text-start transition-colors ${
                      active
                        ? "bg-black/[0.05] dark:bg-white/[0.08]"
                        : "hover:bg-black/[0.045] dark:hover:bg-white/[0.07]"
                    }`}
                  >
                    <span
                      className={`mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-[10px] transition-colors ${
                        active
                          ? "bg-[#0071e3]/12 text-[#0071e3] dark:bg-[#2997ff]/18 dark:text-[#2997ff]"
                          : "bg-black/[0.04] text-[#1d1d1f] group-hover:bg-[#0071e3]/12 group-hover:text-[#0071e3] dark:bg-white/[0.07] dark:text-[#f5f5f7] dark:group-hover:bg-[#2997ff]/18 dark:group-hover:text-[#2997ff]"
                      }`}
                    >
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="inline-flex items-center text-[13px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                        {item.label}
                        <NavLinkPending />
                      </span>
                      <span className="mt-0.5 block text-[11.5px] leading-snug text-[#6e6e73] dark:text-[#a1a1a6]">
                        {item.desc}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5">
          <div className="hidden sm:block min-[70rem]:max-[72rem]:hidden">
            <LangSwitcher className="min-[70rem]:max-w-28" />
          </div>
          <div className="sm:hidden min-[70rem]:max-[72rem]:block">
            <LangSheetButton />
          </div>

          <button
            type="button"
            aria-label={themeLabels[currentTheme]}
            title={mounted ? themeLabels[currentTheme] : undefined}
            onClick={() => setTheme(nextTheme)}
            className="hidden size-8 cursor-pointer items-center justify-center rounded-full text-[#6e6e73] transition-colors hover:bg-black/[0.06] hover:text-[#1d1d1f] sm:inline-flex min-[70rem]:max-[72rem]:hidden dark:text-[#a1a1a6] dark:hover:bg-white/[0.1] dark:hover:text-white"
            suppressHydrationWarning
          >
            {themeIcon}
          </button>

          <a
            href="https://github.com/UniClipboard/UniClipboard"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("github")}
            title={t("github")}
            className="hidden size-8 items-center justify-center rounded-full text-[#6e6e73] transition-colors hover:bg-black/[0.06] hover:text-[#1d1d1f] sm:inline-flex dark:text-[#a1a1a6] dark:hover:bg-white/[0.1] dark:hover:text-white"
          >
            <Github className="size-3.5" />
          </a>

          <div className="hidden md:block">
            {pathname === "/download" ? (
              <span
                aria-current="page"
                className="px-3 text-sm font-semibold text-[#0063c6] dark:text-[#80bdff]"
              >
                {t("download")}
              </span>
            ) : (
              <GlassButton
                asChild
                material="tinted"
                size="sm"
                pull={false}
                className="bg-[#0071e3] text-white"
              >
                <Link href="/download">{t("download")}</Link>
              </GlassButton>
            )}
          </div>

          <button
            ref={menuToggleRef}
            type="button"
            data-testid="menu-toggle"
            aria-label={menuOpen ? t("menuClose") : t("menu")}
            aria-haspopup="dialog"
            aria-controls={menuOpen ? "mobile-navigation" : undefined}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-black/[0.04] text-[#1d1d1f] transition-colors hover:bg-black/[0.08] min-[70rem]:hidden dark:bg-white/[0.08] dark:text-[#f5f5f7] dark:hover:bg-white/[0.14]"
          >
            {menuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Floating Glass Sheet */}
      {menuOpen && (
        <div
          ref={menuRef}
          id="mobile-navigation"
          tabIndex={-1}
          className="pointer-events-auto mx-auto mt-2.5 max-h-[calc(100dvh-5.75rem-env(safe-area-inset-bottom))] overflow-y-auto overscroll-contain rounded-[26px] border border-black/[0.08] bg-white/94 p-4 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.24)] backdrop-blur-2xl outline-none min-[70rem]:hidden dark:border-white/[0.12] dark:bg-[#141417]/94"
          role="dialog"
          aria-label={t("menu")}
        >
          <div className="grid gap-1">
            {featureMenu && (
              <details className="group/features text-[#1d1d1f] dark:text-[#f5f5f7]">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between rounded-[14px] px-3 py-2.5 text-[15px] font-medium hover:bg-black/[0.04] dark:hover:bg-white/[0.06] [&::-webkit-details-marker]:hidden">
                  {featureMenu.label}
                  <ChevronDown
                    aria-hidden
                    className="size-4 text-[#86868b] group-open/features:rotate-180"
                  />
                </summary>
                <div className="ms-3 border-s border-[var(--apple-hairline-strong)] ps-1">
                  {featureLinks}
                </div>
              </details>
            )}
            {mobileNavItems.map((item) => {
              const active = isItemActive(item.matchPrefix);
              const itemClass = `flex items-center justify-between rounded-[14px] px-3 py-2.5 text-[15px] font-medium transition-colors ${
                active
                  ? "bg-black/[0.05] text-[#0071e3] dark:bg-white/[0.08] dark:text-[#2997ff]"
                  : "text-[#1d1d1f] hover:bg-black/[0.04] dark:text-[#f5f5f7] dark:hover:bg-white/[0.06]"
              }`;
              const chevron = (
                <ArrowUpRight className="size-4 text-[#86868b]" aria-hidden />
              );
              if (item.external) {
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={itemClass}
                  >
                    <span className="inline-flex items-center">
                      {item.label}
                    </span>
                    {chevron}
                  </a>
                );
              }
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={item.noPrefetch ? false : undefined}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={itemClass}
                >
                  <span className="inline-flex items-center">
                    {item.label}
                    <NavLinkPending />
                  </span>
                  {chevron}
                </Link>
              );
            })}
          </div>

          <div className="mt-3 flex items-center gap-2 border-t border-black/[0.06] pt-3 md:hidden dark:border-white/[0.08]">
            <Link
              href="/download"
              onClick={() => setMenuOpen(false)}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-[#0071e3] text-[14px] font-semibold text-white transition-colors hover:bg-[#0077ed]"
            >
              <Download className="size-4" aria-hidden />
              {t("download")}
            </Link>
            <button
              type="button"
              aria-label={themeLabels[currentTheme]}
              title={mounted ? themeLabels[currentTheme] : undefined}
              onClick={() => setTheme(nextTheme)}
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-black/[0.08] bg-black/[0.03] text-[#1d1d1f] transition-colors sm:hidden dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-[#f5f5f7]"
              suppressHydrationWarning
            >
              {themeIcon}
            </button>
            <a
              href="https://github.com/UniClipboard/UniClipboard"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("github")}
              title={t("github")}
              className="inline-flex size-10 items-center justify-center rounded-full border border-black/[0.08] bg-black/[0.03] text-[#1d1d1f] transition-colors sm:hidden dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-[#f5f5f7]"
            >
              <Github className="size-4" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
