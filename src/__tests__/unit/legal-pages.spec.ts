/**
 * @jest-environment node
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import {
  getLegalDocument,
  LEGAL_CONTENT_LOCALES,
  resolveLegalLocale,
} from "@/content/legal";
import { renderLegalMarkdownRaw } from "@/lib/legal-markdown";

jest.mock("server-only", () => ({}));

describe("legal pages and 12-locale invariants", () => {
  it("resolves zh to Chinese and other locales to English", () => {
    expect(resolveLegalLocale("zh")).toBe("zh");
    expect(resolveLegalLocale("en")).toBe("en");
    expect(resolveLegalLocale("ja")).toBe("en");
    expect(resolveLegalLocale("ar")).toBe("en");
  });

  it("includes required Google OAuth, contact, and open-source disclosures in both languages", () => {
    for (const locale of LEGAL_CONTENT_LOCALES) {
      const privacy = getLegalDocument("privacy", locale);
      expect(privacy.contentLocale).toBe(locale);
      expect(privacy.document.effectiveDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(privacy.document.lastUpdatedDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(privacy.document.body).toContain("hello@uniclipboard.app");
      expect(privacy.document.body).toContain(
        "https://developers.google.com/terms/api-services-user-data-policy",
      );
      expect(privacy.document.body).toContain("Limited Use");
      expect(privacy.document.body).toContain("Unic Cloud");

      const terms = getLegalDocument("terms", locale);
      expect(terms.contentLocale).toBe(locale);
      expect(terms.document.effectiveDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(terms.document.lastUpdatedDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(terms.document.body).toContain("hello@uniclipboard.app");
      expect(terms.document.body).toContain("AGPL-3.0");
      expect(terms.document.body).toContain("Unic Cloud");
    }
  });

  it("renders markdown with unique heading IDs, TOC entries, and responsive table wrappers", async () => {
    for (const slug of ["privacy", "terms"] as const) {
      for (const locale of LEGAL_CONTENT_LOCALES) {
        const { document } = getLegalDocument(slug, locale);
        const { html, toc } = await renderLegalMarkdownRaw(document.body);

        expect(toc.length).toBeGreaterThanOrEqual(10);
        const ids = toc.map((item) => item.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const item of toc) {
          expect(html).toContain(`id="${item.id}"`);
        }

        if (slug === "privacy") {
          expect(html).toContain("legal-table-wrap");
        }
      }
    }
  });

  it("keeps /privacy and /terms static/ISR without force-dynamic or dynamic request APIs", () => {
    for (const rel of [
      "src/app/[locale]/privacy/page.tsx",
      "src/app/[locale]/terms/page.tsx",
    ]) {
      const full = join(process.cwd(), rel);
      expect(existsSync(full)).toBe(true);
      const source = readFileSync(full, "utf8");
      expect(source).toMatch(/export\s+const\s+revalidate\s*=\s*\d+/);
      expect(source).not.toMatch(/force-dynamic/);
      expect(source).not.toMatch(/\b(headers|cookies)\s*\(/);
      expect(source).not.toMatch(/\bsearchParams\b/);
    }
  });

  it("provides complete legal and footer link keys across all 12 locale message files", () => {
    const messagesDir = join(process.cwd(), "messages");
    const files = readdirSync(messagesDir)
      .filter((f) => f.endsWith(".json"))
      .sort();
    expect(files).toHaveLength(12);

    const en = JSON.parse(readFileSync(join(messagesDir, "en.json"), "utf8"));
    const enLegalKeys = Object.keys(en.legal).sort();
    const enPrivacyKeys = Object.keys(en.legal.privacy).sort();
    const enTermsKeys = Object.keys(en.legal.terms).sort();

    for (const file of files) {
      const msg = JSON.parse(readFileSync(join(messagesDir, file), "utf8"));
      expect(msg.landing.footer.privacy).toBeTruthy();
      expect(msg.landing.footer.terms).toBeTruthy();
      expect(Object.keys(msg.legal).sort()).toEqual(enLegalKeys);
      expect(Object.keys(msg.legal.privacy).sort()).toEqual(enPrivacyKeys);
      expect(Object.keys(msg.legal.terms).sort()).toEqual(enTermsKeys);
    }
  });
});
