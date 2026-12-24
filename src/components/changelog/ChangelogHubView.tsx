import { ArrowRight, ChevronRight, Download, Hash } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { JsonLd } from "@/components/article/sections";
import {
  ChangelogProductTabs,
  changelogProseClasses,
  DownloadButtons,
  SectionSummaryRow,
} from "@/components/changelog/sections";
import { Footer } from "@/components/landing/Footer";
import { GlassLinkButton } from "@/components/landing/GlassLinkButton";
import { Navigation } from "@/components/landing/Navigation";
import { getAllReleases, type ReleaseRecord } from "@/db/releases";
import { type ReleaseProduct } from "@/db/schema";
import { Link } from "@/i18n/intent-link";
import {
  localeAlternates,
  localePathPrefix,
  metaFor,
} from "@/i18n/locale-meta";
import { summarizeNotes } from "@/lib/changelog-parser";
import { renderChangelogMarkdown } from "@/lib/changelog-render";
import { siteConfig } from "@/lib/site-config";

const formatDate = (date: Date, locale: string) =>
  new Intl.DateTimeFormat(metaFor(locale).dateLocale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);

const formatMonth = (date: Date, locale: string) =>
  new Intl.DateTimeFormat(metaFor(locale).dateLocale, {
    year: "numeric",
    month: "long",
  }).format(date);

const pickNotes = (release: ReleaseRecord, locale: string) =>
  locale === "zh" ? release.notesZh : release.notesEn;

const stripVersionHeading = (notes: string) =>
  notes.replace(/^##\s+.+\s*\n+/m, "").trim();

const platformOrder = [
  "darwin-aarch64",
  "darwin-x86_64",
  "windows-x86_64",
  "linux-x86_64",
  "android-arm64-v8a",
  "android-armeabi-v7a",
  "android-x86_64",
  "android-universal",
];

const orderedPlatforms = (
  platforms: ReleaseRecord["platforms"],
): { key: string; url: string }[] => {
  const entries = Object.entries(platforms).map(([key, value]) => ({
    key,
    url: value.url,
  }));
  entries.sort((a, b) => {
    const ai = platformOrder.indexOf(a.key);
    const bi = platformOrder.indexOf(b.key);
    if (ai === -1 && bi === -1) return a.key.localeCompare(b.key);
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
  return entries;
};

export function hubBasePath(product: ReleaseProduct): string {
  if (product === "android") return "/changelog/android";
  if (product === "ios") return "/changelog/ios";
  return "/changelog";
}

function hubStrings(
  t: Awaited<ReturnType<typeof getTranslations<"changelogHub">>>,
  product: ReleaseProduct,
) {
  if (product === "android") {
    return {
      seoTitle: t("androidSeoTitle"),
      seoDescription: t("androidSeoDescription"),
      seoKeywords: t("androidSeoKeywords"),
      ogAlt: t("androidOgAlt"),
      breadcrumbCurrent: t("androidBreadcrumbCurrent"),
      subtitle: t("androidSubtitle"),
      emptyState: t("androidEmptyState"),
    };
  }
  if (product === "ios") {
    return {
      seoTitle: t("iosSeoTitle"),
      seoDescription: t("iosSeoDescription"),
      seoKeywords: t("iosSeoKeywords"),
      ogAlt: t("iosOgAlt"),
      breadcrumbCurrent: t("iosBreadcrumbCurrent"),
      subtitle: t("iosSubtitle"),
      emptyState: t("iosEmptyState"),
    };
  }
  return {
    seoTitle: t("seoTitle"),
    seoDescription: t("seoDescription"),
    seoKeywords: t("seoKeywords"),
    ogAlt: t("ogAlt"),
    breadcrumbCurrent: null,
    subtitle: t("subtitle"),
    emptyState: t("emptyState"),
  };
}

export function changelogOgImage(
  locale: string,
  product: ReleaseProduct,
  alt: string,
) {
  const langSuffix = locale === "zh" ? "zh" : "en";
  const productPrefix = product === "android" ? "android-" : "";
  return {
    url: `/og-changelog-${productPrefix}${langSuffix}.png`,
    width: 1200,
    height: 630,
    alt,
  };
}

export async function changelogHubMetadata(
  locale: string,
  product: ReleaseProduct,
): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "changelogHub" });
  const basePath = hubBasePath(product);
  const canonical = `${localePathPrefix(locale)}${basePath}`;
  const strings = hubStrings(t, product);
  const title = strings.seoTitle;
  const description = strings.seoDescription;
  const keywords = strings.seoKeywords
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
  const meta = metaFor(locale);
  const ogImage = changelogOgImage(locale, product, strings.ogAlt);
  return {
    title: { absolute: title },
    description,
    keywords,
    alternates: {
      canonical,
      languages: localeAlternates(basePath),
    },
    openGraph: {
      title,
      description,
      url: `${siteConfig.url}${canonical}`,
      type: "website",
      siteName: "Unic",
      locale: meta.ogLocale,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export async function ChangelogHubView({
  locale,
  product,
}: {
  locale: string;
  product: ReleaseProduct;
}) {
  const [language, t, releases] = await Promise.all([
    getTranslations({ locale, namespace: "languagePicker" }),
    getTranslations({ locale, namespace: "changelogHub" }),
    getAllReleases(product),
  ]);

  const strings = hubStrings(t, product);
  const basePath = hubBasePath(product);
  const baseUrl = siteConfig.url.replace(/\/$/, "");
  const homePath = localePathPrefix(locale) || "/";
  const canonical = `${localePathPrefix(locale)}${basePath}`;
  const pageUrl = `${baseUrl}${canonical}`;

  const latest = releases[0] ?? null;

  const renderedById = await Promise.all(
    releases.map(async (release) => {
      const notes = stripVersionHeading(pickNotes(release, locale));
      const html = await renderChangelogMarkdown(
        `${release.id}:${locale}:${release.updatedAt.toISOString()}`,
        notes,
      );
      const summary = summarizeNotes(pickNotes(release, locale));
      return { id: release.id, html, summary };
    }),
  );
  const renderedMap = new Map(renderedById.map((r) => [r.id, r]));

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: strings.seoTitle,
    description: strings.seoDescription,
    inLanguage: metaFor(locale).inLanguage,
    url: pageUrl,
    numberOfItems: releases.length,
    itemListElement: releases.map((release, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${baseUrl}${localePathPrefix(locale)}${basePath}/${release.version}`,
      name: `v${release.version}`,
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: t("breadcrumbHome"),
        item: `${baseUrl}${homePath}`,
      },
      ...(strings.breadcrumbCurrent
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: t("breadcrumbCurrent"),
              item: `${baseUrl}${localePathPrefix(locale)}/changelog`,
            },
            {
              "@type": "ListItem",
              position: 3,
              name: strings.breadcrumbCurrent,
              item: pageUrl,
            },
          ]
        : [
            {
              "@type": "ListItem",
              position: 2,
              name: t("breadcrumbCurrent"),
              item: pageUrl,
            },
          ]),
    ],
  };

  return (
    <div className="apple-surface min-h-screen bg-[var(--bento-canvas)] text-[var(--apple-ink)]">
      <Navigation />
      <main>
        {/* Obsidian Keynote Hero Frame (above-the-fold SSR-visible, no AnimateIn) */}
        <section className="pt-[88px] pb-8 md:pt-[96px] md:pb-12">
          <div className="landing-shell">
            <div className="relative isolate overflow-hidden rounded-[32px] border border-white/[0.1] bg-[#07070a] px-6 pt-8 pb-8 text-[#f5f5f7] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.55)] md:px-12 md:pt-11 md:pb-11 lg:rounded-[40px] lg:px-14">
              {/* Luminous sapphire radial aura */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 -z-20"
                style={{
                  background:
                    "radial-gradient(62% 55% at 50% 0%, rgba(41, 151, 255, 0.28) 0%, rgba(99, 102, 241, 0.12) 44%, transparent 78%), radial-gradient(40% 42% at 88% 72%, rgba(56, 189, 248, 0.12) 0%, transparent 70%)",
                }}
              />
              {/* 44px Optical grid */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 -z-10"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)",
                  backgroundSize: "44px 44px",
                  maskImage:
                    "radial-gradient(ellipse 75% 65% at 50% 28%, black 18%, transparent 82%)",
                  WebkitMaskImage:
                    "radial-gradient(ellipse 75% 65% at 50% 28%, black 18%, transparent 82%)",
                }}
              />

              {/* Breadcrumb + Latest Release Telemetry Pill */}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <nav
                  aria-label="Breadcrumb"
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-white/60"
                >
                  <Link href="/" className="transition-colors hover:text-white">
                    {t("breadcrumbHome")}
                  </Link>
                  <ChevronRight
                    className="size-3.5 text-white/35"
                    aria-hidden
                  />
                  {strings.breadcrumbCurrent ? (
                    <>
                      <Link
                        href="/changelog"
                        className="transition-colors hover:text-white"
                      >
                        {t("breadcrumbCurrent")}
                      </Link>
                      <ChevronRight
                        className="size-3.5 text-white/35"
                        aria-hidden
                      />
                      <span className="text-white/90">
                        {strings.breadcrumbCurrent}
                      </span>
                    </>
                  ) : (
                    <span className="text-white/90">
                      {t("breadcrumbCurrent")}
                    </span>
                  )}
                </nav>

                {latest && (
                  <Link
                    href={`${basePath}/${latest.version}`}
                    className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.06] px-3.5 py-1.5 text-[12px] text-white/85 backdrop-blur-md transition-colors hover:border-[#2997ff]/50 hover:bg-white/[0.1]"
                  >
                    <span
                      aria-hidden
                      className="inline-block size-1.5 rounded-full bg-emerald-400"
                      style={{
                        boxShadow: "0 0 0 3px rgba(52, 211, 153, 0.22)",
                        animation: "uc-dot-pulse 2s ease-in-out infinite",
                      }}
                    />
                    <span className="font-mono font-semibold text-white">
                      <bdi dir="ltr">v{latest.version}</bdi>
                    </span>
                    <span className="text-white/40" aria-hidden>
                      ·
                    </span>
                    <span className="text-white/75">{t("latestLabel")}</span>
                    <span
                      className="hidden text-white/40 sm:inline"
                      aria-hidden
                    >
                      ·
                    </span>
                    <span className="hidden text-white/60 sm:inline">
                      {formatDate(latest.pubDate, locale)}
                    </span>
                  </Link>
                )}
              </div>

              {locale !== "en" && locale !== "zh" && (
                <p
                  className="mb-5 inline-flex rounded-full border border-white/[0.12] bg-white/[0.05] px-3.5 py-1 text-[12.5px] text-white/70"
                  role="note"
                >
                  {language("notesAvailability")}
                </p>
              )}

              {/* Heading + Primary CTA + Product Switcher */}
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-[720px]">
                  <div className="mb-4 flex flex-wrap items-center gap-3">
                    <p className="text-[12.5px] font-semibold tracking-[0.06em] text-[#2997ff] uppercase">
                      {t("eyebrow")}
                    </p>
                    <ChangelogProductTabs
                      active={product}
                      desktopLabel={t("productDesktop")}
                      androidLabel={t("productAndroid")}
                      iosLabel={t("productIos")}
                    />
                  </div>
                  <h1
                    className="text-white"
                    style={{
                      fontSize: "clamp(2.25rem, 5vw, 3.65rem)",
                      fontWeight: 600,
                      letterSpacing: "-0.038em",
                      lineHeight: 1.06,
                      textWrap: "balance",
                    }}
                  >
                    {t("title")}
                  </h1>
                  <p
                    className="mt-4 text-white/70"
                    style={{
                      fontSize: "clamp(1rem, 1.5vw, 1.15rem)",
                      lineHeight: 1.55,
                      maxWidth: 640,
                      textWrap: "pretty",
                    }}
                  >
                    {strings.subtitle}
                  </p>
                </div>

                <div className="shrink-0">
                  <GlassLinkButton
                    href="/download"
                    material="clear"
                    size="md"
                    tint={0.14}
                    icon={<Download className="size-4" />}
                    iconPosition="start"
                    className="text-white"
                  >
                    {t("downloadLabel")}
                  </GlassLinkButton>
                </div>
              </div>

              {/* Latest Quick Downloads Bar */}
              {latest && orderedPlatforms(latest.platforms).length > 0 && (
                <div className="mt-8 border-t border-white/[0.1] pt-6">
                  <DownloadButtons
                    entries={orderedPlatforms(latest.platforms)}
                    label={t("latestLabel")}
                    variant="hero"
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Release Timeline */}
        <section className="pt-4 pb-20 md:pt-6 md:pb-28">
          <div className="landing-shell">
            {releases.length === 0 ? (
              <div className="bento-tile p-10 text-center md:p-14">
                <p className="text-[15.5px] leading-[1.6] text-[#6e6e73] dark:text-[#a1a1a6]">
                  {strings.emptyState}
                </p>
              </div>
            ) : (
              <ol className="relative m-0 list-none space-y-6 p-0 md:space-y-8">
                {releases.map((release, i) => {
                  const rendered = renderedMap.get(release.id);
                  const prev = releases[i - 1];
                  const showMonth =
                    !prev ||
                    formatMonth(prev.pubDate, locale) !==
                      formatMonth(release.pubDate, locale);
                  const detailHref = `${basePath}/${release.version}`;
                  const isLatest = i === 0;
                  const platforms = orderedPlatforms(release.platforms);

                  return (
                    <li
                      key={release.id}
                      id={`v${release.version}`}
                      className="grid scroll-mt-28 gap-x-8 gap-y-3 md:grid-cols-[172px_1fr]"
                    >
                      {/* Sticky Timeline Date Rail */}
                      <div className="relative md:sticky md:top-24 md:self-start md:pe-4 md:pt-2">
                        <div className="flex items-center gap-2.5 md:flex-col md:items-start md:gap-1">
                          {showMonth && (
                            <p className="font-mono text-[12px] font-semibold tracking-[0.04em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                              {formatMonth(release.pubDate, locale)}
                            </p>
                          )}
                          <p className="font-mono text-[11.5px] tracking-[0.03em] text-[#86868b]">
                            <time dateTime={release.pubDate.toISOString()}>
                              {formatDate(release.pubDate, locale)}
                            </time>
                          </p>
                        </div>
                        {/* Timeline node dot on desktop */}
                        <span
                          aria-hidden
                          className={
                            isLatest
                              ? "absolute -end-[19px] top-3.5 hidden size-2.5 rounded-full bg-[#0071e3] ring-4 ring-[#0071e3]/20 md:block dark:bg-[#2997ff] dark:ring-[#2997ff]/25"
                              : "absolute -end-[18px] top-3.5 hidden size-2 rounded-full bg-[#c7c7cc] ring-4 ring-[var(--bento-canvas)] md:block dark:bg-[#48484a]"
                          }
                        />
                      </div>

                      {/* Bento Release Card */}
                      <article
                        className={
                          isLatest
                            ? "bento-tile-accent p-6 md:p-8"
                            : "bento-tile p-6 md:p-8"
                        }
                      >
                        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--bento-border)] pb-5">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h2 className="m-0">
                              <Link
                                href={detailHref}
                                className="inline-flex items-center rounded-full border border-[var(--bento-border)] bg-[var(--bento-tile-muted)] px-3.5 py-1 font-mono text-[15px] font-semibold tracking-[-0.01em] text-[#1d1d1f] no-underline transition-colors hover:border-[#0071e3]/40 hover:text-[#0071e3] dark:text-[#f5f5f7] dark:hover:border-[#2997ff]/45 dark:hover:text-[#2997ff]"
                              >
                                <bdi dir="ltr">v{release.version}</bdi>
                              </Link>
                            </h2>
                            {isLatest && (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0071e3]/25 bg-[#0071e3]/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-[0.04em] text-[#0071e3] uppercase dark:border-[#2997ff]/35 dark:bg-[#2997ff]/15 dark:text-[#2997ff]">
                                <span
                                  aria-hidden
                                  className="inline-block size-1.5 rounded-full bg-[#0071e3] dark:bg-[#2997ff]"
                                />
                                {t("latestLabel")}
                              </span>
                            )}
                          </div>

                          <a
                            href={`#v${release.version}`}
                            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[11.5px] text-[#86868b] transition-colors hover:bg-[var(--bento-tile-muted)] hover:text-[#1d1d1f] dark:hover:text-[#f5f5f7]"
                            aria-label={t("permalink")}
                          >
                            <Hash className="size-3" aria-hidden />
                            <span>v{release.version}</span>
                          </a>
                        </header>

                        {rendered?.summary?.sections && (
                          <SectionSummaryRow
                            sections={rendered.summary.sections}
                          />
                        )}

                        {rendered?.html && (
                          <div
                            lang={locale === "zh" ? "zh-CN" : "en"}
                            dir="ltr"
                            className={`mt-5 ${changelogProseClasses}`}
                            dangerouslySetInnerHTML={{ __html: rendered.html }}
                          />
                        )}

                        <footer className="mt-7 flex flex-col gap-4 border-t border-[var(--bento-border)] pt-5 sm:flex-row sm:items-end sm:justify-between">
                          <Link
                            href={detailHref}
                            className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-[#0071e3] transition-opacity hover:opacity-80 dark:text-[#2997ff]"
                          >
                            <span>
                              {t("viewVersion", { version: release.version })}
                            </span>
                            <ArrowRight
                              aria-hidden
                              className="size-3.5 transition-transform group-hover:translate-x-0.5"
                            />
                          </Link>

                          {platforms.length > 0 && (
                            <DownloadButtons
                              entries={platforms}
                              label={t("downloadShort")}
                            />
                          )}
                        </footer>
                      </article>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </section>
      </main>
      <Footer />
      <JsonLd data={[itemListSchema, breadcrumbSchema]} />
    </div>
  );
}
