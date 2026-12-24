import { drizzle } from "drizzle-orm/better-sqlite3";

import { openSqlite } from "../../src/db/connection";
import { articles, articleTranslations, releases } from "../../src/db/schema";
import { ARTICLE_LOCALES } from "../../src/lib/article-locales";

const client = openSqlite(process.argv[2]);
const database = drizzle(client);
const datePublished = "2026-05-04";

try {
  const { id } = database
    .insert(articles)
    .values({
      slug: "language-fixture",
      category: "blog",
      datePublished,
      status: "published",
    })
    .returning()
    .get();
  for (const locale of ARTICLE_LOCALES) {
    const title = locale === "zh" ? "跨设备剪贴板" : "Cross-device clipboard";
    database
      .insert(articleTranslations)
      .values({
        articleId: id,
        locale,
        payload: {
          contentType: "markdown",
          seo: { title, description: title, keywords: title, ogAlt: title },
          hero: { title, subtitle: "" },
          meta: {
            breadcrumbCurrent: title,
            lastUpdatedLabel: "Updated",
            lastUpdatedDate: datePublished,
          },
          body: `## ${title}\n\n\`unic send\``,
        },
      })
      .run();
  }
  for (const product of ["desktop", "android", "ios"] as const) {
    database
      .insert(releases)
      .values({
        product,
        version: "9.8.7",
        pubDate: new Date(datePublished),
        notesEn: "## Changes\n- Faster transfers",
        notesZh: "## 更新\n- 提升传输速度",
        platforms: {},
        rawPayload: {},
      })
      .run();
  }
} finally {
  client.close();
}
