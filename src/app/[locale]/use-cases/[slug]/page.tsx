import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  ArticleLayout,
  buildArticleMetadata,
} from "@/components/article/ArticleLayout";
import {
  buildMarkdownArticleMetadata,
  MarkdownArticleLayout,
} from "@/components/article/MarkdownArticleLayout";
import { getAllPublishedSlugs, getArticle } from "@/db/articles";
import { ARTICLE_LOCALES, isArticleLocale } from "@/lib/article-locales";

export const revalidate = 86400;

const CATEGORY = "use-cases" as const;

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
  if (!article) return {};
  const entry = {
    slug,
    category: CATEGORY,
    datePublished: article.datePublished,
  } as const;
  return article.content.contentType === "markdown"
    ? buildMarkdownArticleMetadata(entry, article.content, locale)
    : buildArticleMetadata(entry, article.content, locale);
}

export default async function UseCaseArticlePage({ params }: PageProps) {
  const { locale, slug } = await params;
  if (!isArticleLocale(locale)) notFound();
  const article = await getArticle(CATEGORY, slug, locale);
  if (!article) notFound();

  const entry = {
    slug,
    category: CATEGORY,
    datePublished: article.datePublished,
  } as const;
  return article.content.contentType === "markdown" ? (
    <MarkdownArticleLayout
      entry={entry}
      content={article.content}
      locale={locale}
    />
  ) : (
    <ArticleLayout entry={entry} content={article.content} locale={locale} />
  );
}
