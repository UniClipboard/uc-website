import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";
import { getPublishedArticlesByCategory } from "@/db/articles";
import { Link } from "@/i18n/intent-link";
import {
  localeAlternates,
  localePathPrefix,
  metaFor,
} from "@/i18n/locale-meta";
import {
  ARTICLE_LOCALES,
  type ArticleCategoryValue,
  isArticleLocale,
} from "@/lib/article-content";
import { siteConfig } from "@/lib/site-config";

import { BreadcrumbBar, JsonLd } from "./sections";

export type HubConfig = {
  category: ArticleCategoryValue;
  pagePath: string;
  namespace: string;
};

export async function buildHubMetadata(
  config: HubConfig,
  locale: string,
): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: config.namespace });

  const canonical = `${localePathPrefix(locale)}${config.pagePath}`;
  const title = t("seoTitle");
  const description = t("seoDescription");
  const keywords = t("seoKeywords")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);

  const meta = metaFor(locale);
  const ogImage = {
    url: meta.ogImage,
    width: 1730,
    height: 909,
    alt: t("ogAlt"),
  };

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical,
      languages: localeAlternates(config.pagePath),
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

type HubProps = {
  config: HubConfig;
  locale: string;
};

export async function ArticleHubLayout({ config, locale }: HubProps) {
  if (!isArticleLocale(locale)) {
    const t = await getTranslations({ locale, namespace: config.namespace });
    const language = await getTranslations({
      locale,
      namespace: "languagePicker",
    });
    return (
      <div className="apple-surface min-h-screen bg-[var(--bento-canvas)] text-[var(--apple-ink)]">
        <Navigation />
        <main className="min-h-[65vh] pt-[88px] pb-20 md:pt-[96px] md:pb-28">
          <div className="landing-shell">
            <div className="bento-tile-accent max-w-[760px] p-8 md:p-12">
              <p className="text-[12.5px] font-semibold tracking-[0.06em] text-[#0071e3] uppercase dark:text-[#2997ff]">
                {t("eyebrow")}
              </p>
              <h1
                className="mt-2.5 text-[#1d1d1f] dark:text-[#f5f5f7]"
                style={{
                  fontSize: "clamp(1.85rem, 4vw, 2.75rem)",
                  fontWeight: 600,
                  letterSpacing: "-0.032em",
                  lineHeight: 1.1,
                  textWrap: "balance",
                }}
              >
                {t("title")}
              </h1>
              <p className="mt-4 text-[16px] leading-[1.65] text-[#6e6e73] dark:text-[#a1a1a6]">
                {language("contentAvailability")}
              </p>
              <ul className="mt-7 flex list-none flex-wrap gap-3 p-0">
                {ARTICLE_LOCALES.map((code) => (
                  <li key={code} className="m-0">
                    <a
                      href={`${localePathPrefix(code)}${config.pagePath}`}
                      hrefLang={metaFor(code).inLanguage}
                      lang={metaFor(code).inLanguage}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#0071e3]/25 bg-white/85 px-4 text-[14px] font-medium text-[#0071e3] backdrop-blur-md transition-all hover:border-[#0071e3]/45 hover:bg-white dark:border-[#2997ff]/30 dark:bg-white/[0.08] dark:text-[#2997ff] dark:hover:bg-white/[0.14]"
                    >
                      <span>{code === "en" ? "English" : "简体中文"}</span>
                      <ChevronRight
                        aria-hidden
                        className="size-3.5 rtl:rotate-180"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const t = await getTranslations({ locale, namespace: config.namespace });
  const articles = await getPublishedArticlesByCategory(
    config.category,
    locale,
  );

  const baseUrl = siteConfig.url.replace(/\/$/, "");
  const homePath = localePathPrefix(locale) || "/";
  const canonical = `${localePathPrefix(locale)}${config.pagePath}`;
  const pageUrl = `${baseUrl}${canonical}`;

  const articleHref = (slug: string) => `${config.pagePath}/${slug}`;

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: t("seoTitle"),
    description: t("seoDescription"),
    inLanguage: metaFor(locale).inLanguage,
    url: pageUrl,
    isPartOf: { "@type": "WebSite", name: siteConfig.brand, url: baseUrl },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: articles.length,
      itemListElement: articles.map((article, i) => {
        const itemUrl = `${baseUrl}${localePathPrefix(locale)}${articleHref(article.slug)}`;
        const description =
          article.content.hero.subtitle?.trim() ||
          article.content.seo.description;
        return {
          "@type": "ListItem",
          position: i + 1,
          url: itemUrl,
          name: article.content.hero.title,
          item: {
            "@type":
              article.content.contentType === "markdown"
                ? "BlogPosting"
                : "Article",
            "@id": itemUrl,
            url: itemUrl,
            headline: article.content.hero.title,
            description,
            inLanguage: metaFor(locale).inLanguage,
            datePublished: article.datePublished,
            dateModified: new Date(article.updatedAt).toISOString(),
          },
        };
      }),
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
        name: t("breadcrumbCurrent"),
        item: pageUrl,
      },
    ],
  };

  return (
    <div className="apple-surface min-h-screen bg-[var(--bento-canvas)] text-[var(--apple-ink)]">
      <Navigation />
      <main>
        {/* Compact Obsidian Keynote Hero Frame (above-the-fold SSR-visible, no AnimateIn) */}
        <section className="pt-[88px] pb-8 md:pt-[96px] md:pb-10">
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

              {/* Breadcrumb + Article Count Pill */}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <BreadcrumbBar
                  items={[
                    { label: t("breadcrumbHome"), href: "/" },
                    { label: t("breadcrumbCurrent") },
                  ]}
                  variant="dark"
                  className="mb-0"
                />
                <span className="inline-flex items-center rounded-full border border-white/[0.14] bg-white/[0.06] px-3.5 py-1.5 font-mono text-[11.5px] tracking-[0.04em] text-white/80 backdrop-blur-md">
                  {t("countLabel", { count: articles.length })}
                </span>
              </div>

              <div className="max-w-[780px]">
                <p className="mb-2.5 text-[12.5px] font-semibold tracking-[0.06em] text-[#2997ff] uppercase">
                  {t("eyebrow")}
                </p>
                <h1
                  className="text-white"
                  style={{
                    fontSize: "clamp(2.15rem, 4.8vw, 3.5rem)",
                    fontWeight: 600,
                    letterSpacing: "-0.036em",
                    lineHeight: 1.07,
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
                    maxWidth: 660,
                    textWrap: "pretty",
                  }}
                >
                  {t("subtitle")}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Bento Article Cards Grid */}
        <section className="pt-2 pb-20 md:pt-4 md:pb-28">
          <div className="landing-shell">
            {articles.length === 0 ? (
              <div className="bento-tile p-8 text-center md:p-12">
                <p className="text-[16px] leading-[1.6] text-[#6e6e73] dark:text-[#a1a1a6]">
                  {t("emptyState")}
                </p>
              </div>
            ) : (
              <ul className="grid list-none gap-5 p-0 md:grid-cols-2 md:gap-6">
                {articles.map((article) => (
                  <li key={article.id} className="m-0">
                    <Link
                      href={articleHref(article.slug)}
                      className="bento-tile group flex h-full flex-col justify-between p-7 hover:-translate-y-0.5 md:p-8"
                    >
                      <div>
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center rounded-full bg-[#0071e3]/[0.08] px-3 py-1 text-[11.5px] font-semibold tracking-[0.04em] text-[#0071e3] uppercase dark:bg-[#2997ff]/[0.14] dark:text-[#2997ff]">
                            {t("categoryLabel")}
                          </span>
                          <span className="inline-flex items-center rounded-full bg-[var(--bento-tile-muted)] px-2.5 py-1 font-mono text-[11px] tracking-[0.03em] text-[#6e6e73] dark:text-[#a1a1a6]">
                            <time
                              dateTime={article.content.meta.lastUpdatedDate}
                            >
                              {article.content.meta.lastUpdatedDate}
                            </time>
                          </span>
                        </div>
                        <h2
                          className="mb-3 text-[#1d1d1f] transition-colors group-hover:text-[#0071e3] dark:text-[#f5f5f7] dark:group-hover:text-[#2997ff]"
                          style={{
                            fontSize: "clamp(1.25rem, 2.3vw, 1.5rem)",
                            fontWeight: 600,
                            letterSpacing: "-0.022em",
                            lineHeight: 1.24,
                            textWrap: "balance",
                          }}
                        >
                          {article.content.hero.title}
                        </h2>
                        <p className="mb-6 text-[15px] leading-[1.62] text-[#6e6e73] dark:text-[#a1a1a6]">
                          {article.content.hero.subtitle}
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#0071e3] dark:text-[#2997ff]">
                        <span>{t("readMore")}</span>
                        <ChevronRight
                          aria-hidden
                          className="size-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                        />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
      <Footer />
      <JsonLd data={[collectionSchema, breadcrumbSchema]} />
    </div>
  );
}
