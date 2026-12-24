/** Audit the build artifact: the console route table can hide dynamic bailouts. */
import { readFileSync } from "node:fs";

import { routing } from "../src/i18n/routing";
import { isArticleLocale } from "../src/lib/article-locales";

const manifest = JSON.parse(
  readFileSync(".next/prerender-manifest.json", "utf8"),
);
const results: { route: string; actual: unknown; expected: number }[] = [];
const errors: string[] = [];
const fixtures = process.argv.includes("--fixtures");
for (const locale of routing.locales) {
  const check = (path: string, expected: number) => {
    const route = `/${locale}${path}`;
    const actual = manifest.routes[route]?.initialRevalidateSeconds;
    results.push({ route, actual: actual ?? null, expected });
    if (actual !== expected)
      errors.push(
        `${route}: expected static ISR ${expected}, received ${String(actual)}`,
      );
  };
  check("", 3600);
  check("/try", 3600);
  check("/privacy", 86400);
  check("/terms", 86400);
  for (const path of [
    "/download",
    "/sponsor",
    "/blog",
    "/compare",
    "/use-cases",
  ])
    check(path, 1800);
  for (const path of ["/changelog", "/changelog/ios", "/changelog/android"]) {
    check(path, 1800);
    if (fixtures) check(`${path}/9.8.7`, 86400);
  }
  if (fixtures && isArticleLocale(locale)) {
    check("/blog/language-fixture", 86400);
    check("/compare/maccy", 86400);
    check("/compare/icloud-universal-clipboard", 86400);
    check("/use-cases/mac-to-windows-clipboard", 86400);
  }
}
console.log(JSON.stringify({ results, errors }, null, 2));
if (errors.length) process.exitCode = 1;
