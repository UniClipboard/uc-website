import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { Article, BreadcrumbBar, JsonLd } from "@/components/article/sections";
import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";
import { getLegalDocument, type LegalDocSlug } from "@/content/legal";
import { Link } from "@/i18n/intent-link";
import {
  localeAlternates,
  localePathPrefix,
  metaFor,
} from "@/i18n/locale-meta";
import { renderLegalMarkdown } from "@/lib/legal-markdown";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const proseClasses = [
  "[&_h2]:mt-11",
  "[&_h2:first-child]:mt-0",
  "[&_h2]:mb-4",
  "[&_h2]:scroll-mt-28",
  "[&_h2]:text-[clamp(1.35rem,2.3vw,1.7rem)]",
  "[&_h2]:font-semibold",
  "[&_h2]:tracking-[-0.024em]",
  "[&_h2]:leading-[1.22]",
  "[&_h2]:text-[#1d1d1f]",
  "dark:[&_h2]:text-[#f5f5f7]",
  "[&_h3]:mt-7",
  "[&_h3]:mb-3",
  "[&_h3]:scroll-mt-28",
  "[&_h3]:text-[1.08rem]",
  "[&_h3]:font-semibold",
  "[&_h3]:tracking-[-0.015em]",
  "[&_h3]:text-[#1d1d1f]",
  "dark:[&_h3]:text-[#f5f5f7]",
  "[&_p]:my-4",
  "[&_p]:text-[15.5px]",
  "[&_p]:leading-[1.75]",
  "[&_p]:text-[#1d1d1f]/88",
  "dark:[&_p]:text-[#f5f5f7]/88",
  "[&_a]:text-[#0071e3]",
  "dark:[&_a]:text-[#2997ff]",
  "[&_a]:underline",
  "[&_a]:underline-offset-4",
  "[&_a]:decoration-[#0071e3]/35",
  "dark:[&_a]:decoration-[#2997ff]/35",
  "hover:[&_a]:decoration-[#0071e3]",
  "dark:hover:[&_a]:decoration-[#2997ff]",
  "[&_strong]:text-[#1d1d1f]",
  "dark:[&_strong]:text-[#f5f5f7]",
  "[&_strong]:font-semibold",
  "[&_em]:italic",
  "[&_ul]:my-4",
  "[&_ul]:list-disc",
  "[&_ul]:ps-6",
  "[&_ul]:text-[#1d1d1f]/88",
  "dark:[&_ul]:text-[#f5f5f7]/88",
  "[&_ol]:my-4",
  "[&_ol]:list-decimal",
  "[&_ol]:ps-6",
  "[&_ol]:text-[#1d1d1f]/88",
  "dark:[&_ol]:text-[#f5f5f7]/88",
  "[&_li]:my-1.5",
  "[&_li]:text-[15.5px]",
  "[&_li]:leading-[1.7]",
  "[&_blockquote]:my-0",
  "[&_blockquote]:mb-8",
  "[&_blockquote]:rounded-e-[16px]",
  "[&_blockquote]:border-s-[3px]",
  "[&_blockquote]:border-[#0071e3]",
  "dark:[&_blockquote]:border-[#2997ff]",
  "[&_blockquote]:bg-[var(--bento-tile-muted)]",
  "[&_blockquote]:py-4",
  "[&_blockquote]:ps-5",
  "[&_blockquote]:pe-5",
  "[&_blockquote]:text-[#424245]",
  "dark:[&_blockquote]:text-[#d2d2d7]",
  "[&_blockquote_p]:my-0",
  "[&_blockquote_p]:text-[15px]",
  "[&_blockquote_p]:leading-[1.68]",
  "[&_code]:rounded-[6px]",
  "[&_code]:bg-[var(--bento-tile-muted)]",
  "[&_code]:px-1.5",
  "[&_code]:py-0.5",
  "[&_code]:font-mono",
  "[&_code]:text-[13px]",
  "[&_code]:text-[#1d1d1f]",
  "dark:[&_code]:text-[#f5f5f7]",
  "[&_table]:w-full",
  "[&_table]:min-w-[540px]",
  "[&_table]:border-collapse",
  "[&_table]:text-[13.5px]",
  "[&_th]:border-b",
  "[&_th]:border-[var(--bento-border)]",
  "[&_th]:bg-[var(--bento-tile-muted)]",
  "[&_th]:px-4",
  "[&_th]:py-3",
  "[&_th]:text-start",
  "[&_th]:font-semibold",
  "[&_th]:text-[#1d1d1f]",
  "dark:[&_th]:text-[#f5f5f7]",
  "[&_td]:border-b",
  "[&_td]:border-[var(--bento-border)]",
  "[&_td]:px-4",
  "[&_td]:py-3",
  "[&_td]:align-top",
  "[&_td]:leading-[1.6]",
  "[&_td]:text-[#1d1d1f]/88",
  "dark:[&_td]:text-[#f5f5f7]/88",
  "[&_tr:last-child_td]:border-b-0",
  "[&_hr]:my-10",
  "[&_hr]:border-[var(--bento-border)]",
].join(" ");

export async function buildLegalMetadata(
  slug: LegalDocSlug,
  locale: string,
): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "legal" });
  const pagePath = `/${slug}`;
  const canonical = `${localePathPrefix(locale)}${pagePath}`;
  const title = t(`${slug}.seoTitle`);
  const description = t(`${slug}.seoDescription`);
  const meta = metaFor(locale);
  const ogImage = {
    url: meta.ogImage,
    width: 1730,
    height: 909,
    alt: t(`${slug}.title`),
  };

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: localeAlternates(pagePath),
    },
    openGraph: {
      title,
      description,
      url: `${siteConfig.url}${canonical}`,
      type: "website",
      siteName: siteConfig.brand,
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

export async function LegalPageLayout({
  slug,
  locale,
}: {
  slug: LegalDocSlug;
  locale: string;
}) {
  const t = await getTranslations({ locale, namespace: "legal" });
  const { contentLocale, document } = getLegalDocument(slug, locale);
  const { html: renderedHtml, toc } = await renderLegalMarkdown(
    slug,
    contentLocale,
    document.lastUpdatedDate,
    document.body,
  );

  const pagePath = `/${slug}`;
  const siblingSlug: LegalDocSlug = slug === "privacy" ? "terms" : "privacy";
  const siblingPath = `/${siblingSlug}`;

  const baseUrl = siteConfig.url.replace(/\/$/, "");
  const homePath = localePathPrefix(locale) || "/";
  const canonical = `${localePathPrefix(locale)}${pagePath}`;
  const pageUrl = `${baseUrl}${canonical}`;
  const title = t(`${slug}.title`);
  const subtitle = t(`${slug}.subtitle`);
  const showLanguageNote = locale !== "en" && locale !== "zh";
  const contentLang = contentLocale === "zh" ? "zh-CN" : "en";

  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: t(`${slug}.seoTitle`),
    description: t(`${slug}.seoDescription`),
    url: pageUrl,
    inLanguage: metaFor(locale).inLanguage,
    datePublished: document.effectiveDate,
    dateModified: document.lastUpdatedDate,
    isPartOf: {
      "@type": "WebSite",
      name: siteConfig.brand,
      url: baseUrl,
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
      {
        "@type": "ListItem",
        position: 2,
        name: title,
        item: pageUrl,
      },
    ],
  };

  return (
    <div className="apple-surface min-h-screen bg-[var(--bento-canvas)] text-[var(--apple-ink)]">
      <Navigation />
      <Article>
        {/* Obsidian Keynote Hero Frame (above-the-fold SSR-visible, no AnimateIn) */}
        <section className="pt-[88px] pb-6 md:pt-[96px] md:pb-8">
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

              {/* Breadcrumb + Last Updated Pill */}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <BreadcrumbBar
                  items={[
                    { label: t("breadcrumbHome"), href: "/" },
                    { label: title },
                  ]}
                  variant="dark"
                  className="mb-0"
                />
                <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.06] px-3.5 py-1.5 font-mono text-[11.5px] text-white/80 backdrop-blur-md">
                  <span className="text-white/60">{t("lastUpdatedLabel")}</span>
                  <span aria-hidden className="text-white/35">
                    ·
                  </span>
                  <time
                    dateTime={document.lastUpdatedDate}
                    className="text-white"
                  >
                    {document.lastUpdatedDate}
                  </time>
                </div>
              </div>

              {showLanguageNote && (
                <div
                  role="note"
                  className="mb-5 inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-2xl border border-white/[0.12] bg-white/[0.05] px-4 py-2 text-[12.5px] text-white/75"
                >
                  <span>{t("languageAvailability")}</span>
                  <span className="inline-flex items-center gap-2">
                    <a
                      href={pagePath}
                      lang="en"
                      className="font-medium text-[#2997ff] underline underline-offset-4 hover:text-white"
                    >
                      English
                    </a>
                    <span aria-hidden className="text-white/35">
                      ·
                    </span>
                    <a
                      href={`/zh${pagePath}`}
                      lang="zh-CN"
                      className="font-medium text-[#2997ff] underline underline-offset-4 hover:text-white"
                    >
                      简体中文
                    </a>
                  </span>
                </div>
              )}

              <div className="max-w-[820px]">
                <p className="mb-2.5 text-[12.5px] font-semibold tracking-[0.06em] text-[#2997ff] uppercase">
                  {t("eyebrow")}
                </p>
                <h1
                  className="text-white"
                  style={{
                    fontSize: "clamp(2rem, 4.6vw, 3.35rem)",
                    fontWeight: 600,
                    letterSpacing: "-0.036em",
                    lineHeight: 1.08,
                    textWrap: "balance",
                  }}
                >
                  {title}
                </h1>
                <p
                  className="mt-4 text-white/75"
                  style={{
                    fontSize: "clamp(1rem, 1.5vw, 1.15rem)",
                    lineHeight: 1.55,
                    maxWidth: 680,
                    textWrap: "pretty",
                  }}
                >
                  {subtitle}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Editorial Bento Reading Canvas */}
        <section className="pt-2 pb-20 md:pt-4 md:pb-28">
          <div className="landing-shell">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px] lg:items-start xl:grid-cols-[minmax(0,1fr)_280px]">
              <div className="bento-tile min-w-0 p-6 sm:p-8 md:p-11 lg:p-12">
                <div
                  lang={contentLang}
                  dir="ltr"
                  className={cn("mx-auto max-w-[740px] min-w-0", proseClasses)}
                  dangerouslySetInnerHTML={{ __html: renderedHtml }}
                />
              </div>

              <aside className="order-first space-y-5 lg:sticky lg:top-24 lg:order-none">
                {toc.length > 0 && (
                  <nav
                    aria-label={t("tableOfContents")}
                    className="bento-tile p-5 md:p-6"
                  >
                    <p className="mb-3.5 font-mono text-[11px] font-semibold tracking-[0.06em] text-[#0071e3] uppercase dark:text-[#2997ff]">
                      {t("tableOfContents")}
                    </p>
                    <ol
                      lang={contentLang}
                      dir="ltr"
                      className="m-0 list-none space-y-1.5 p-0"
                    >
                      {toc.map((item) => (
                        <li key={item.id} className="m-0">
                          <a
                            href={`#${item.id}`}
                            className="block rounded-[10px] px-2.5 py-1.5 text-[13px] leading-[1.45] text-[#6e6e73] transition-colors hover:bg-[var(--bento-tile-muted)] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-[#f5f5f7]"
                          >
                            {item.title}
                          </a>
                        </li>
                      ))}
                    </ol>
                  </nav>
                )}

                <div className="bento-tile p-5 md:p-6">
                  <p className="mb-3 font-mono text-[11px] font-semibold tracking-[0.06em] text-[#86868b] uppercase">
                    {t("relatedTitle")}
                  </p>
                  <Link
                    href={siblingPath}
                    className="group flex items-center justify-between gap-2 rounded-[12px] border border-[var(--bento-border)] bg-[var(--bento-tile-muted)]/60 px-3.5 py-2.5 text-[13.5px] font-medium text-[#1d1d1f] transition-colors hover:border-[#0071e3]/40 hover:text-[#0071e3] dark:text-[#f5f5f7] dark:hover:border-[#2997ff]/45 dark:hover:text-[#2997ff]"
                  >
                    <span>{t(`${siblingSlug}.title`)}</span>
                    <ArrowRight
                      aria-hidden
                      className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 rtl:rotate-180"
                    />
                  </Link>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </Article>
      <Footer />
      <JsonLd data={[webPageSchema, breadcrumbSchema]} />
    </div>
  );
}
