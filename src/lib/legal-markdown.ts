import "server-only";

import type { Element, Root } from "hast";
import { toHtml } from "hast-util-to-html";
import { toString as hastToString } from "hast-util-to-string";
import { unstable_cache } from "next/cache";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { visit } from "unist-util-visit";

import type { LegalDocSlug, LegalLocale } from "@/content/legal";

export type LegalTocItem = {
  id: string;
  title: string;
};

export type RenderedLegalDoc = {
  html: string;
  toc: LegalTocItem[];
};

const slugifyHeading = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-+|-+$/g, "") || "section";

const headingIdPlugin = (toc: LegalTocItem[]) => () => (tree: Root) => {
  const seen = new Map<string, number>();
  visit(tree, "element", (node: Element) => {
    if (node.tagName !== "h2") return;
    const title = hastToString(node).trim();
    if (!title) return;
    const base = slugifyHeading(title);
    const next = (seen.get(base) ?? 0) + 1;
    seen.set(base, next);
    const id = next === 1 ? base : `${base}-${next}`;
    node.properties = node.properties ?? {};
    node.properties.id = id;
    const existing = node.properties.className;
    const classes = Array.isArray(existing)
      ? existing.map(String)
      : typeof existing === "string"
        ? existing.split(/\s+/).filter(Boolean)
        : [];
    if (!classes.includes("scroll-mt-28")) classes.push("scroll-mt-28");
    node.properties.className = classes;
    toc.push({ id, title });
  });
};

const responsiveTablePlugin = () => (tree: Root) => {
  visit(tree, "element", (node: Element, index, parent) => {
    if (node.tagName !== "table" || !parent || typeof index !== "number") {
      return;
    }
    if (
      parent.type === "element" &&
      parent.tagName === "div" &&
      Array.isArray(parent.properties?.className) &&
      parent.properties.className.includes("legal-table-wrap")
    ) {
      return;
    }
    const wrapper: Element = {
      type: "element",
      tagName: "div",
      properties: {
        className: [
          "legal-table-wrap",
          "my-7",
          "overflow-x-auto",
          "rounded-[18px]",
          "border",
          "border-[var(--bento-border)]",
        ],
      },
      children: [node],
    };
    parent.children[index] = wrapper;
  });
};

export async function renderLegalMarkdownRaw(
  body: string,
): Promise<RenderedLegalDoc> {
  const toc: LegalTocItem[] = [];
  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(headingIdPlugin(toc))
    .use(responsiveTablePlugin);
  const mdast = processor.parse(body);
  const hast = (await processor.run(mdast)) as Root;
  return { html: toHtml(hast), toc };
}

export const renderLegalMarkdown = (
  slug: LegalDocSlug,
  locale: LegalLocale,
  lastUpdatedDate: string,
  body: string,
): Promise<RenderedLegalDoc> =>
  unstable_cache(
    () => renderLegalMarkdownRaw(body),
    ["legal-markdown", slug, locale, lastUpdatedDate],
    { tags: [`legal:${slug}`] },
  )();
