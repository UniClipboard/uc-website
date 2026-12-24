import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Download,
} from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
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
import {
  getAllReleases,
  getReleaseByVersion,
  type ReleaseRecord,
} from "@/db/releases";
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

import { changelogOgImage, hubBasePath } from "./ChangelogHubView";

const formatDate = (date: Date, locale: string) =>
  new Intl.DateTimeFormat(metaFor(locale).dateLocale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);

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

const pickNotes = (release: ReleaseRecord, locale: string) =>
  locale === "zh" ? release.notesZh : release.notesEn;

const stripVersionHeading = (notes: string) =>
  notes.replace(/^##\s+.+\s*\n+/m, "").trim();

function detailStrings(
  t: Awaited<ReturnType<typeof getTranslations<"changelogHub">>>,
  product: ReleaseProduct,
  version: string,
  date: string,
) {
  if (product === "android") {
    return {
      notFoundBrand: "Unic Android",
      notFoundDescription: t("androidSeoDescription"),
      seoKeywords: t("androidSeoKeywords"),
      ogAlt: t("androidOgAlt"),
      title: t("androidDetailSeoTitle", { version }),
      description: t("androidDetailSeoDescription", { version, date }),
      operatingSystem: "Android",
      breadcrumbCurrent: t("androidBreadcrumbCurrent"),
    };
  }
  if (product === "ios") {
    return {
      notFoundBrand: "Unic iOS",
      notFoundDescription: t("iosSeoDescription"),
      seoKeywords: t("iosSeoKeywords"),
      ogAlt: t("iosOgAlt"),
      title: t("iosDetailSeoTitle", { version }),
      description: t("iosDetailSeoDescription", { version, date }),
      operatingSystem: "iOS",
      breadcrumbCurrent: t("iosBreadcrumbCurrent"),
    };
  }
  return {
    notFoundBrand: "Unic",
    notFoundDescription: t("seoDescription"),
    seoKeywords: t("seoKeywords"),
    ogAlt: t("ogAlt"),
    title: t("detailSeoTitle", { version }),
    description: t("detailSeoDescription", { version, date }),
    operatingSystem: "macOS, Windows, Linux",
    breadcrumbCurrent: null,
  };
}

export async function changelogDetailMetadata(
  locale: string,
  version: string,
  product: ReleaseProduct,
): Promise<Metadata> {
  const release = await getReleaseByVersion(version, product);
  const t = await getTranslations({ locale, namespace: "changelogHub" });

  const strings = detailStrings(
    t,
    product,
    version,
    release ? formatDate(release.pubDate, locale) : "",
  );
  const basePath = hubBasePath(product);
  const routePath = `${basePath}/${version}`;
  const canonical = `${localePathPrefix(locale)}${routePath}`;
  const keywords = strings.seoKeywords
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
  const meta = metaFor(locale);
  const ogImage = changelogOgImage(locale, product, strings.ogAlt);

  if (!release) {
    const notFoundTitle = `${t("notFoundTitle")} — ${strings.notFoundBrand}`;
    const notFoundDescription = strings.notFoundDescription;
    return {
      title: { absolute: notFoundTitle },
      description: notFoundDescription,
      keywords,
      robots: { index: false, follow: false },
      alternates: {
        canonical,
        languages: localeAlternates(routePath),
      },
      openGraph: {
        title: notFoundTitle,
        description: notFoundDescription,
        url: `${siteConfig.url}${canonical}`,
        type: "website",
        siteName: "Unic",
        locale: meta.ogLocale,
        images: [ogImage],
      },
      twitter: {
        card: "summary_large_image",
        title: notFoundTitle,
        description: notFoundDescription,
        images: [ogImage],
      },
    };
  }

  return {
    title: { absolute: strings.title },
    description: strings.description,
    keywords,
    alternates: {
      canonical,
      languages: localeAlternates(routePath),
    },
    openGraph: {
      title: strings.title,
      description: strings.description,
      url: `${siteConfig.url}${canonical}`,
      type: "article",
      siteName: "Unic",
      locale: meta.ogLocale,
      images: [ogImage],
      publishedTime: release.pubDate.toISOString(),
    },
    twitter: {
      card: "summary_large_image",
      title: strings.title,
      description: strings.description,
      images: [ogImage],
    },
  };
}

export async function ChangelogDetailView({
  locale,
  version,
  product,
}: {
  locale: string;
  version: string;
  product: ReleaseProduct;
}) {
  const [language, t, release, releases] = await Promise.all([
    getTranslations({ locale, namespace: "languagePicker" }),
    getTranslations({ locale, namespace: "changelogHub" }),
    getReleaseByVersion(version, product),
    getAllReleases(product),
  ]);

  if (!release) notFound();

  const strings = detailStrings(
    t,
    product,
    version,
    formatDate(release.pubDate, locale),
  );
  const basePath = hubBasePath(product);
  const idx = releases.findIndex((r) => r.version === version);
  const newer = idx > 0 ? releases[idx - 1] : null;
  const older =
    idx >= 0 && idx < releases.length - 1 ? releases[idx + 1] : null;
  const isLatest = idx === 0;

  const notes = stripVersionHeading(pickNotes(release, locale));
  const html = await renderChangelogMarkdown(
    `${release.id}:${locale}:${release.updatedAt.toISOString()}:detail`,
    notes,
  );
  const summary = summarizeNotes(pickNotes(release, locale));
  const platforms = orderedPlatforms(release.platforms);

  const githubReleaseUrl = `https://github.com/UniClipboard/UniClipboard/releases/tag/v${release.version}`;

  const baseUrl = siteConfig.url.replace(/\/$/, "");
  const homePath = localePathPrefix(locale) || "/";
  const canonical = `${localePathPrefix(locale)}${basePath}/${version}`;
  const pageUrl = `${baseUrl}${canonical}`;
  const parentUrl = `${baseUrl}${localePathPrefix(locale)}${basePath}`;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: strings.title,
    description: strings.description,
    inLanguage: locale === "zh" ? "zh-CN" : "en",
    datePublished: release.pubDate.toISOString(),
    dateModified: release.updatedAt.toISOString(),
    mainEntityOfPage: pageUrl,
    url: pageUrl,
    author: { "@type": "Organization", name: "Unic", url: baseUrl },
    publisher: {
      "@type": "Organization",
      name: "Unic",
      url: baseUrl,
    },
    about: {
      "@type": "SoftwareApplication",
      name: "Unic",
      softwareVersion: release.version,
      operatingSystem: strings.operatingSystem,
    },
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
              item: parentUrl,
            },
            {
              "@type": "ListItem",
              position: 4,
              name: `v${release.version}`,
              item: pageUrl,
            },
          ]
        : [
            {
              "@type": "ListItem",
              position: 2,
              name: t("breadcrumbCurrent"),
              item: parentUrl,
            },
            {
              "@type": "ListItem",
              position: 3,
              name: `v${release.version}`,
              item: pageUrl,
            },
          ]),
    ],
  };

  return (
    <div className="apple-surface min-h-screen bg-[var(--bento-canvas)] text-[var(--apple-ink)]">
      <Navigation />
      <main>
        {/* Compact Obsidian Keynote Hero Frame (above-the-fold SSR-visible, no AnimateIn) */}
        <section className="pt-[88px] pb-8 md:pt-[96px] md:pb-10">
          <div className="landing-shell" style={{ maxWidth: 960 }}>
            <div className="relative isolate overflow-hidden rounded-[32px] border border-white/[0.1] bg-[#07070a] px-6 pt-8 pb-8 text-[#f5f5f7] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.55)] md:px-11 md:pt-10 md:pb-10 lg:rounded-[40px] lg:px-12">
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

              {/* Breadcrumb + Release Date Telemetry Row */}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <nav
                  aria-label="Breadcrumb"
                  className="inline-flex flex-wrap items-center gap-1.5 text-[12.5px] font-medium text-white/60"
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
                      <Link
                        href={basePath}
                        className="transition-colors hover:text-white"
                      >
                        {strings.breadcrumbCurrent}
                      </Link>
                    </>
                  ) : (
                    <Link
                      href="/changelog"
                      className="transition-colors hover:text-white"
                    >
                      {t("breadcrumbCurrent")}
                    </Link>
                  )}
                  <ChevronRight
                    className="size-3.5 text-white/35"
                    aria-hidden
                  />
                  <span className="font-mono text-white/90">
                    <bdi dir="ltr">v{release.version}</bdi>
                  </span>
                </nav>

                <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.06] px-3.5 py-1.5 text-[12px] text-white/80 backdrop-blur-md">
                  {isLatest && (
                    <>
                      <span
                        aria-hidden
                        className="inline-block size-1.5 rounded-full bg-emerald-400"
                        style={{
                          boxShadow: "0 0 0 3px rgba(52, 211, 153, 0.22)",
                          animation: "uc-dot-pulse 2s ease-in-out infinite",
                        }}
                      />
                      <span className="font-medium text-emerald-300">
                        {t("latestLabel")}
                      </span>
                      <span className="text-white/35" aria-hidden>
                        ·
                      </span>
                    </>
                  )}
                  <span className="text-white/60">{t("releasedOn")}</span>
                  <time
                    dateTime={release.pubDate.toISOString()}
                    className="font-mono font-medium text-white"
                  >
                    {formatDate(release.pubDate, locale)}
                  </time>
                </div>
              </div>

              {locale !== "en" && locale !== "zh" && (
                <p
                  className="mb-5 inline-flex rounded-full border border-white/[0.12] bg-white/[0.05] px-3.5 py-1 text-[12.5px] text-white/70"
                  role="note"
                >
                  {language("notesAvailability")}
                </p>
              )}

              {/* Version Title + Actions */}
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <div className="mb-3 flex flex-wrap items-center gap-3">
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
                    className="font-mono text-white"
                    style={{
                      fontSize: "clamp(2.25rem, 5vw, 3.5rem)",
                      fontWeight: 600,
                      letterSpacing: "-0.03em",
                      lineHeight: 1.05,
                    }}
                  >
                    <bdi dir="ltr">v{release.version}</bdi>
                  </h1>
                  {summary.sections.length > 0 && (
                    <SectionSummaryRow
                      sections={summary.sections}
                      surface="dark"
                      className="mt-5"
                    />
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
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
                  {release.buildNumber === null && (
                    <a
                      href={githubReleaseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/[0.14] bg-white/[0.06] px-4 text-[13.5px] font-medium text-white/90 backdrop-blur-md transition-all hover:border-white/[0.28] hover:bg-white/[0.12] hover:text-white"
                    >
                      <span>GitHub</span>
                      <ArrowUpRight
                        className="size-4 text-white/70"
                        aria-hidden
                      />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Release Notes Reading Card */}
        <section className="pb-10 md:pb-12">
          <div className="landing-shell" style={{ maxWidth: 960 }}>
            <div className="bento-tile p-6 md:p-10">
              {platforms.length > 0 && (
                <div className="mb-8 rounded-[20px] border border-[var(--bento-border)] bg-[var(--bento-tile-muted)] p-5">
                  <DownloadButtons
                    entries={platforms}
                    label={t("downloadLabel")}
                  />
                </div>
              )}

              <article
                className={changelogProseClasses}
                lang={locale === "zh" ? "zh-CN" : "en"}
                dir="ltr"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            </div>
          </div>
        </section>

        {/* Previous / Next Version Bento Navigation */}
        <section className="pb-20 md:pb-28">
          <div className="landing-shell" style={{ maxWidth: 960 }}>
            <div className="grid gap-4 md:grid-cols-2">
              {older ? (
                <Link
                  href={`${basePath}/${older.version}`}
                  className="bento-tile group flex flex-col gap-1.5 p-6 no-underline"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.06em] text-[#86868b] uppercase">
                    <ChevronLeft
                      aria-hidden
                      className="size-3.5 transition-transform group-hover:-translate-x-0.5"
                    />
                    {t("olderRelease")}
                  </span>
                  <span className="font-mono text-[18px] font-semibold tracking-[-0.015em] text-[#1d1d1f] transition-colors group-hover:text-[#0071e3] dark:text-[#f5f5f7] dark:group-hover:text-[#2997ff]">
                    <bdi dir="ltr">v{older.version}</bdi>
                  </span>
                  <span className="text-[13.5px] text-[#6e6e73] dark:text-[#a1a1a6]">
                    {formatDate(older.pubDate, locale)}
                  </span>
                </Link>
              ) : (
                <span aria-hidden />
              )}

              {newer ? (
                <Link
                  href={`${basePath}/${newer.version}`}
                  className="bento-tile group flex flex-col items-end gap-1.5 p-6 text-end no-underline"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.06em] text-[#86868b] uppercase">
                    {t("newerRelease")}
                    <ChevronRight
                      aria-hidden
                      className="size-3.5 transition-transform group-hover:translate-x-0.5"
                    />
                  </span>
                  <span className="font-mono text-[18px] font-semibold tracking-[-0.015em] text-[#1d1d1f] transition-colors group-hover:text-[#0071e3] dark:text-[#f5f5f7] dark:group-hover:text-[#2997ff]">
                    <bdi dir="ltr">v{newer.version}</bdi>
                  </span>
                  <span className="text-[13.5px] text-[#6e6e73] dark:text-[#a1a1a6]">
                    {formatDate(newer.pubDate, locale)}
                  </span>
                </Link>
              ) : (
                <span aria-hidden />
              )}
            </div>

            <div className="mt-8 flex justify-center">
              <Link
                href={basePath}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--bento-border)] bg-[var(--bento-tile)] px-5 py-2.5 text-[13.5px] font-medium text-[#1d1d1f] shadow-[var(--bento-shadow)] transition-all hover:border-[var(--bento-border-hover)] hover:text-[#0071e3] dark:text-[#f5f5f7] dark:hover:text-[#2997ff]"
              >
                <ChevronLeft aria-hidden className="size-3.5" />
                <span>{t("backToList")}</span>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <JsonLd data={[articleSchema, breadcrumbSchema]} />
    </div>
  );
}
