import { localeMeta } from "./locale-meta";
import { type Locale, routing } from "./routing";

export const browserLocaleMap = new Map<string, Locale>([
  ["zh-hant", "zh-TW"],
  ["zh-hk", "zh-TW"],
  ["zh-mo", "zh-TW"],
  ["pt", "pt-BR"],
]);

for (const code of routing.locales) {
  browserLocaleMap.set(code.toLowerCase(), code);
  browserLocaleMap.set(localeMeta[code].inLanguage.toLowerCase(), code);
}

export function browserLocales() {
  const languages = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];
  return languages.flatMap((language) => {
    const tag = language.toLowerCase();
    const match =
      browserLocaleMap.get(tag) ??
      browserLocaleMap.get(tag.split("-", 2).join("-")) ??
      browserLocaleMap.get(tag.split("-")[0]);
    return match ? [match] : [];
  });
}
