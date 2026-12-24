export const ARTICLE_LOCALES = ["en", "zh"] as const;
export type ArticleLocale = (typeof ARTICLE_LOCALES)[number];

export const isArticleLocale = (locale: string): locale is ArticleLocale =>
  (ARTICLE_LOCALES as readonly string[]).includes(locale);
