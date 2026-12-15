import { type LegalDocumentBody, privacyContent } from "./privacy";
import { termsContent } from "./terms";

export type LegalDocSlug = "privacy" | "terms";
export type LegalLocale = "en" | "zh";

export const LEGAL_CONTENT_LOCALES: readonly LegalLocale[] = ["en", "zh"];

export function resolveLegalLocale(locale: string): LegalLocale {
  return locale === "zh" ? "zh" : "en";
}

export function getLegalDocument(
  slug: LegalDocSlug,
  locale: string,
): { contentLocale: LegalLocale; document: LegalDocumentBody } {
  const contentLocale = resolveLegalLocale(locale);
  const map = slug === "privacy" ? privacyContent : termsContent;
  return { contentLocale, document: map[contentLocale] };
}
