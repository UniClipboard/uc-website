import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  buildMarkdownArticleMetadata,
  MarkdownArticleLayout,
} from "@/components/article/MarkdownArticleLayout";
import { getAllPublishedSlugs, getArticle } from "@/db/articles";
import { ARTICLE_LOCALES, isArticleLocale } from "@/lib/article-locales";

export const revalidate = 86400;

const CATEGORY = "blog" as const;

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateStaticParams() {
  const all = await getAllPublishedSlugs();
  return all
    .filter((a) => a.category === CATEGORY)
    .flatMap((a) =>
      ARTICLE_LOCALES.map((locale) => ({ locale, slug: a.slug })),
    );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isArticleLocale(locale)) return {};
  const article = await getArticle(CATEGORY, slug, locale);
  if (!article || article.content.contentType !== "markdown") return {};
  return buildMarkdownArticleMetadata(
    {
      slug: article.slug,
      category: CATEGORY,
      datePublished: article.datePublished,
    },
    article.content,
    locale,
  );
}

export default async function BlogArticlePage({ params }: PageProps) {
  const { locale, slug } = await params;
  // `articleTranslations.locale` is a Postgres enum of ARTICLE_LOCALES only, so
  // a locale outside that set must be rejected before it reaches the query.
  if (!isArticleLocale(locale)) notFound();
  const article = await getArticle(CATEGORY, slug, locale);
  if (!article || article.content.contentType !== "markdown") notFound();

  return (
    <MarkdownArticleLayout
      entry={{
        slug: article.slug,
        category: CATEGORY,
        datePublished: article.datePublished,
      }}
      content={article.content}
      locale={locale}
    />
  );
}
