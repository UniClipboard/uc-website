"use client";

import { Github, Menu, X } from "lucide-react";
import { useLinkStatus } from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

import { Icons } from "@/components/icons";
import { BrandLogo } from "@/components/landing/BrandLogo";
import {
  LangSheetButton,
  LangSwitcher,
} from "@/components/landing/LangSwitcher";
import { Link, usePathname } from "@/i18n/navigation";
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

export function Navigation() {
  const t = useTranslations("landing.navigation");
  const { theme, setTheme } = useTheme();
  const locale = useLocale();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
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

  const navItems: {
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
    { href: "/blog", label: t("blog"), matchPrefix: "/blog" },
    { href: "/compare", label: t("compare"), matchPrefix: "/compare" },
    { href: "/use-cases", label: t("useCases"), matchPrefix: "/use-cases" },
    {
      href: getDocsHref(locale),
      label: t("docs"),
      matchPrefix: "/docs",
      external: true,
    },
    { href: "/changelog", label: t("changelog"), matchPrefix: "/changelog" },
    { href: "/sponsor", label: t("sponsor"), matchPrefix: "/sponsor" },
  ];

  const isItemActive = (matchPrefix: string) =>
    pathname === matchPrefix || pathname.startsWith(`${matchPrefix}/`);

  return (
    <header className="border-border bg-background/90 fixed inset-x-0 top-0 z-50 border-b border-dashed backdrop-blur-xs">
      <nav className="landing-shell flex items-center justify-between py-4">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="pixel-box-soft bg-background inline-flex shrink-0 p-[2px] transition-transform duration-100 group-hover:-translate-y-[1px]">
            <BrandLogo size={26} blink />
          </span>
          <span className="wordmark text-foreground text-[17px] sm:text-[19px]">
            Unic
          </span>
        </Link>

        <div className="text-muted-foreground hidden items-center gap-1.5 text-[13.5px] md:flex">
          {navItems.map((item) => {
            const active = isItemActive(item.matchPrefix);
            const className = active
              ? "bg-foreground text-background inline-flex items-center gap-1.5 px-2.5 py-1 transition-none"
              : "hover:bg-bg2 hover:text-foreground inline-flex items-center gap-1.5 px-2.5 py-1 transition-none";
            if (item.external) {
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={className}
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
                className={className}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
                <NavLinkPending />
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden sm:block">
            <LangSwitcher />
          </div>
          <div className="sm:hidden">
            <LangSheetButton />
          </div>

          <button
            type="button"
            aria-label={themeLabels[currentTheme]}
            title={mounted ? themeLabels[currentTheme] : undefined}
            onClick={() => setTheme(nextTheme)}
            className="pixel-box-soft bg-card text-muted-foreground hover:bg-bg2 hover:text-foreground hidden size-7 cursor-pointer items-center justify-center transition-none sm:inline-flex"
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
            className="pixel-box-soft bg-card text-foreground hover:bg-bg2 hidden size-7 items-center justify-center transition-none sm:inline-flex"
          >
            <Github className="size-3.5" />
          </a>

          <Link
            href="/download"
            className="pixel-btn-primary hidden h-7 items-center justify-center px-3 text-[12px] font-medium md:inline-flex"
          >
            {t("download")}
          </Link>

          <button
            type="button"
            data-testid="menu-toggle"
            aria-label={menuOpen ? t("menuClose") : t("menu")}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="pixel-box-soft bg-card text-foreground hover:bg-bg2 inline-flex size-7 items-center justify-center transition-none md:hidden"
          >
            {menuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div
          className="bg-background border-border fixed inset-x-0 top-[64px] bottom-0 z-40 border-t border-dashed md:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div className="landing-shell flex h-full flex-col gap-1 py-6">
            {navItems.map((item) => {
              const active = isItemActive(item.matchPrefix);
              const itemClass =
                "text-foreground hover:bg-bg2 flex items-center justify-between border-b border-hair2 px-3 py-3.5 text-[16px] font-medium transition-colors";
              const chevron = (
                <span
                  className="text-muted2 font-pixel"
                  style={{
                    fontSize: 11,
                    letterSpacing: "0.05em",
                  }}
                >
                  ↗
                </span>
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

            <div className="mt-5 flex items-center gap-3 pt-2">
              <button
                type="button"
                aria-label={themeLabels[currentTheme]}
                title={mounted ? themeLabels[currentTheme] : undefined}
                onClick={() => setTheme(nextTheme)}
                className="border-border bg-background text-muted-foreground hover:border-foreground hover:text-foreground inline-flex size-9 cursor-pointer items-center justify-center border transition-colors"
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
                className="border-border bg-background text-foreground hover:border-foreground hover:bg-bg2 inline-flex size-9 items-center justify-center border transition-colors"
              >
                <Github className="size-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
