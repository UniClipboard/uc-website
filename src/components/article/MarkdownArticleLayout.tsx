import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { Article, BreadcrumbBar, JsonLd } from "@/components/article/sections";
import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";
import {
  localeAlternates,
  localePathPrefix,
  metaFor,
} from "@/i18n/locale-meta";
import {
  ARTICLE_LOCALES,
  type ArticleCategoryValue,
  type ArticleLocale,
  type MarkdownArticleContent,
} from "@/lib/article-content";
import { renderArticleMarkdown } from "@/lib/article-markdown";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const HUB_BASE_PATH: Partial<Record<ArticleCategoryValue, string>> = {
  blog: "/blog",
};

const HUB_NAMESPACE: Partial<Record<ArticleCategoryValue, string>> = {
  blog: "blogHub",
};

export type MarkdownArticleEntry = {
  slug: string;
  category: ArticleCategoryValue;
  datePublished: string;
};

const articlePagePath = (entry: MarkdownArticleEntry) =>
  `${HUB_BASE_PATH[entry.category] ?? "/blog"}/${entry.slug}`;

export async function buildMarkdownArticleMetadata(
  entry: MarkdownArticleEntry,
  content: MarkdownArticleContent,
  locale: string,
): Promise<Metadata> {
  const pagePath = articlePagePath(entry);
  const canonical = `${localePathPrefix(locale)}${pagePath}`;
  const keywords = content.seo.keywords
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);

  const meta = metaFor(locale);
  const ogImage = {
    url: meta.ogImage,
    width: 1730,
    height: 909,
    alt: content.seo.ogAlt,
  };

  return {
    title: content.seo.title,
    description: content.seo.description,
    keywords,
    alternates: {
      canonical,
      languages: localeAlternates(pagePath, ARTICLE_LOCALES),
    },
    openGraph: {
      title: content.seo.title,
      description: content.seo.description,
      url: `${siteConfig.url}${canonical}`,
      type: "article",
      siteName: siteConfig.brand,
      locale: meta.ogLocale,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: content.seo.title,
      description: content.seo.description,
      images: [ogImage],
    },
  };
}

const proseClasses = [
  "[&_h2]:mt-11",
  "[&_h2:first-child]:mt-0",
  "[&_h2]:mb-4",
  "[&_h2]:scroll-mt-24",
  "[&_h2]:text-[clamp(1.45rem,2.5vw,1.85rem)]",
  "[&_h2]:font-semibold",
  "[&_h2]:tracking-[-0.026em]",
  "[&_h2]:leading-[1.2]",
  "[&_h2]:text-[#1d1d1f]",
  "dark:[&_h2]:text-[#f5f5f7]",
  "[&_h3]:mt-8",
  "[&_h3]:mb-3",
  "[&_h3]:scroll-mt-24",
  "[&_h3]:text-[1.15rem]",
  "[&_h3]:font-semibold",
  "[&_h3]:tracking-[-0.015em]",
  "[&_h3]:text-[#1d1d1f]",
  "dark:[&_h3]:text-[#f5f5f7]",
  "[&_p]:my-4",
  "[&_p]:text-[16px]",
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
  "[&_ul]:my-5",
  "[&_ul]:list-disc",
  "[&_ul]:ps-6",
  "[&_ul]:text-[#1d1d1f]/88",
  "dark:[&_ul]:text-[#f5f5f7]/88",
  "[&_ol]:my-5",
  "[&_ol]:list-decimal",
  "[&_ol]:ps-6",
  "[&_ol]:text-[#1d1d1f]/88",
  "dark:[&_ol]:text-[#f5f5f7]/88",
  "[&_li]:my-1.5",
  "[&_li]:leading-[1.7]",
  "[&_blockquote]:my-6",
  "[&_blockquote]:rounded-e-[16px]",
  "[&_blockquote]:border-s-[3px]",
  "[&_blockquote]:border-[#0071e3]",
  "dark:[&_blockquote]:border-[#2997ff]",
  "[&_blockquote]:bg-[var(--bento-tile-muted)]",
  "[&_blockquote]:py-3.5",
  "[&_blockquote]:ps-5",
  "[&_blockquote]:pe-5",
  "[&_blockquote]:text-[#6e6e73]",
  "dark:[&_blockquote]:text-[#a1a1a6]",
  "[&_blockquote]:italic",
  "[&_blockquote_p]:my-0",
  "[&_code]:rounded-[6px]",
  "[&_code]:bg-[var(--bento-tile-muted)]",
  "[&_code]:px-1.5",
  "[&_code]:py-0.5",
  "[&_code]:font-mono",
  "[&_code]:text-[13px]",
  "[&_code]:text-[#1d1d1f]",
  "dark:[&_code]:text-[#f5f5f7]",
  // Background + token colors come from `@shikijs/rehype` dual themes
  // (github-light / github-dark) via CSS vars in globals.css.
  "[&_pre]:my-6",
  "[&_pre]:overflow-x-auto",
  "[&_pre]:rounded-[18px]",
  "[&_pre]:border",
  "[&_pre]:border-[var(--bento-border)]",
  "[&_pre]:p-5",
  "[&_pre]:text-[13px]",
  "[&_pre]:leading-[1.65]",
  "[&_pre>code]:bg-transparent",
  "[&_pre>code]:p-0",
  "[&_pre>code]:text-inherit",
  "[&_table]:my-7",
  "[&_table]:w-full",
  "[&_table]:border-collapse",
  "[&_table]:overflow-hidden",
  "[&_table]:rounded-[18px]",
  "[&_table]:border",
  "[&_table]:border-[var(--bento-border)]",
  "[&_table]:text-sm",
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
  "[&_td]:text-[#1d1d1f]/88",
  "dark:[&_td]:text-[#f5f5f7]/88",
  "[&_tr:last-child_td]:border-b-0",
  "[&_hr]:my-10",
  "[&_hr]:border-[var(--bento-border)]",
  "[&_img]:my-6",
  "[&_img]:max-w-full",
  "[&_img]:rounded-[18px]",
  "[&_img]:border",
  "[&_img]:border-[var(--bento-border)]",
].join(" ");

export async function MarkdownArticleLayout({
  entry,
  content,
  locale,
}: {
  entry: MarkdownArticleEntry;
  content: MarkdownArticleContent;
  locale: ArticleLocale;
}) {
  const namespace = HUB_NAMESPACE[entry.category] ?? "blogHub";
  const hubT = await getTranslations({ locale, namespace });
  const breadcrumbHome = hubT("breadcrumbHome");
  const breadcrumbParent = hubT("breadcrumbCurrent");
  const tocLabel = hubT("tableOfContents");

  const baseUrl = siteConfig.url.replace(/\/$/, "");
  const homePath = localePathPrefix(locale) || "/";
  const pagePath = articlePagePath(entry);
  const canonical = `${localePathPrefix(locale)}${pagePath}`;
  const pageUrl = `${baseUrl}${canonical}`;
  const parentPath = HUB_BASE_PATH[entry.category] ?? "/blog";
  const parentUrl = `${baseUrl}${localePathPrefix(locale)}${parentPath}`;
  const ogImage = `${baseUrl}${metaFor(locale).ogImage}`;
  const logoUrl = `${baseUrl}/favicon/apple-touch-icon.png`;
  const keywords = content.seo.keywords
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);

  const blogPostingSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: content.seo.title,
    description: content.seo.description,
    image: ogImage,
    inLanguage: metaFor(locale).inLanguage,
    datePublished: entry.datePublished,
    dateModified: content.meta.lastUpdatedDate,
    mainEntityOfPage: pageUrl,
    url: pageUrl,
    keywords,
    author: { "@type": "Organization", name: siteConfig.brand, url: baseUrl },
    publisher: {
      "@type": "Organization",
      name: siteConfig.brand,
      url: baseUrl,
      logo: { "@type": "ImageObject", url: logoUrl },
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: breadcrumbHome,
        item: `${baseUrl}${homePath}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: breadcrumbParent,
        item: parentUrl,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: content.meta.breadcrumbCurrent,
        item: pageUrl,
      },
    ],
  };

  const { html: renderedHtml, toc } = await renderArticleMarkdown(
    entry.category,
    entry.slug,
    locale,
    content.meta.lastUpdatedDate,
    content.body,
  );
  const hasToc = toc.length > 0;

  return (
    <div className="apple-surface min-h-screen bg-[var(--bento-canvas)] text-[var(--apple-ink)]">
      <Navigation />
      <Article>
        {/* Compact Obsidian Keynote Hero Frame (above-the-fold SSR-visible, no AnimateIn) */}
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
                    { label: breadcrumbHome, href: "/" },
                    { label: breadcrumbParent, href: parentPath },
                    { label: content.meta.breadcrumbCurrent },
                  ]}
                  variant="dark"
                  className="mb-0"
                />
                <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.06] px-3.5 py-1.5 font-mono text-[11.5px] text-white/80 backdrop-blur-md">
                  <span className="text-white/60">
                    {content.meta.lastUpdatedLabel}
                  </span>
                  <span aria-hidden className="text-white/35">
                    ·
                  </span>
                  <time
                    dateTime={content.meta.lastUpdatedDate}
                    className="text-white"
                  >
                    {content.meta.lastUpdatedDate}
                  </time>
                </div>
              </div>

              <div className="max-w-[820px]">
                <p className="mb-2.5 text-[12.5px] font-semibold tracking-[0.06em] text-[#2997ff] uppercase">
                  {breadcrumbParent}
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
                  {content.hero.title}
                </h1>
                {content.hero.subtitle && (
                  <p
                    className="mt-4 text-white/75"
                    style={{
                      fontSize: "clamp(1rem, 1.5vw, 1.15rem)",
                      lineHeight: 1.55,
                      maxWidth: 680,
                      textWrap: "pretty",
                    }}
                  >
                    {content.hero.subtitle}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Editorial Bento Reading Canvas */}
        <section className="pt-2 pb-20 md:pt-4 md:pb-28">
          <div className="landing-shell">
            <div
              className={cn(
                "grid gap-6",
                hasToc
                  ? "lg:grid-cols-[minmax(0,1fr)_260px] lg:items-start xl:grid-cols-[minmax(0,1fr)_280px]"
                  : "mx-auto max-w-[860px]",
              )}
            >
              <div className="bento-tile min-w-0 p-6 sm:p-8 md:p-11 lg:p-12">
                <div
                  className={cn("mx-auto max-w-[740px] min-w-0", proseClasses)}
                  dangerouslySetInnerHTML={{ __html: renderedHtml }}
                />
              </div>

              {hasToc && (
                <aside className="order-first lg:sticky lg:top-24 lg:order-none">
                  <nav aria-label={tocLabel} className="bento-tile p-5 md:p-6">
                    <p className="mb-3.5 font-mono text-[11px] font-semibold tracking-[0.06em] text-[#0071e3] uppercase dark:text-[#2997ff]">
                      {tocLabel}
                    </p>
                    <ol className="m-0 list-none space-y-2 p-0">
                      {toc.map((item) => (
                        <li key={item.id} className="m-0">
                          <a
                            href={`#${item.id}`}
                            className="block rounded-[10px] px-2.5 py-1.5 text-[13.5px] leading-[1.45] text-[#6e6e73] transition-colors hover:bg-[var(--bento-tile-muted)] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-[#f5f5f7]"
                          >
                            {item.title}
                          </a>
                        </li>
                      ))}
                    </ol>
                  </nav>
                </aside>
              )}
            </div>
          </div>
        </section>
      </Article>
      <Footer />
      <JsonLd data={[blogPostingSchema, breadcrumbSchema]} />
    </div>
  );
}
