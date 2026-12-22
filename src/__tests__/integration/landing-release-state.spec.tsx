import { readFileSync } from "node:fs";
import { join } from "node:path";

import { isValidElement, type ReactElement, type ReactNode } from "react";

import enMessages from "../../../messages/en.json";

const getDesktopStableVersionMock = jest.fn<Promise<string | null>, []>();
const fetchGitHubStarsMock = jest.fn();

jest.mock("../../lib/site-config", () => ({
  siteConfig: {
    brand: "UniClipboard",
    url: "http://localhost:3000",
    verification: { google: "", bing: "", baidu: "", yandex: "" },
    analytics: { gaMeasurementId: "" },
  },
}));

jest.mock("../../lib/release-feed/flarerelease-downloads", () => ({
  getDesktopStableVersion: (...args: []) =>
    getDesktopStableVersionMock(...args),
}));

jest.mock("../../lib/github-stars", () => ({
  fetchGitHubStars: (...args: []) => fetchGitHubStarsMock(...args),
}));

import LandingPage from "@/app/[locale]/page";
import { FinalDownloadCta } from "@/components/landing/FinalDownloadCta";
import { routing } from "@/i18n/routing";

// Read from disk for every routed locale, so adding a locale without its
// message file fails here instead of silently echoing key paths.
const messagesByLocale: Record<string, unknown> = Object.fromEntries(
  routing.locales.flatMap((locale) => {
    try {
      const file = join(__dirname, "../../../messages", `${locale}.json`);
      return [[locale, JSON.parse(readFileSync(file, "utf8"))]];
    } catch {
      return [];
    }
  }),
);

let currentLocale = "en";

const resolveDotPath = (
  dictionary: Record<string, unknown>,
  key: string,
): string => {
  const parts = key.split(".");
  let cursor: unknown = dictionary;
  for (const part of parts) {
    if (cursor && typeof cursor === "object" && part in (cursor as object)) {
      cursor = (cursor as Record<string, unknown>)[part];
    } else {
      return key;
    }
  }
  return typeof cursor === "string" ? cursor : key;
};

jest.mock("next-intl/server", () => ({
  getLocale: async () => currentLocale,
  getTranslations: async (
    arg: string | { locale?: string; namespace?: string },
  ) => {
    const namespace = typeof arg === "string" ? arg : (arg?.namespace ?? "");
    const messages = messagesByLocale[currentLocale] ?? enMessages;
    const dictionary = namespace.split(".").reduce<unknown>((cursor, part) => {
      if (cursor && typeof cursor === "object" && part in (cursor as object))
        return (cursor as Record<string, unknown>)[part];
      return undefined;
    }, messages) as Record<string, unknown> | undefined;
    const passthrough = (key: string) => key;
    const translator = ((key: string) => {
      if (!dictionary) return key;
      return resolveDotPath(dictionary, key);
    }) as ((key: string) => string) & { raw: (key: string) => unknown };
    translator.raw = passthrough;
    return translator;
  },
}));

function findElements(
  node: ReactNode,
  predicate: (el: ReactElement) => boolean,
): ReactElement[] {
  const results: ReactElement[] = [];
  if (Array.isArray(node)) {
    for (const child of node) results.push(...findElements(child, predicate));
    return results;
  }
  if (!isValidElement(node)) return results;
  if (predicate(node)) results.push(node);
  const props = node.props as { children?: ReactNode };
  if (props.children) {
    results.push(...findElements(props.children, predicate));
  }
  return results;
}

describe("landing release state integration", () => {
  beforeEach(() => {
    currentLocale = "en";
    jest.clearAllMocks();
    fetchGitHubStarsMock.mockResolvedValue({ status: "ok", stars: 1234 });
  });

  it("passes the FlareRelease desktop stable version to FinalDownloadCta and SoftwareApplication schema", async () => {
    getDesktopStableVersionMock.mockResolvedValue("2.6.0");

    const tree = await LandingPage({
      params: Promise.resolve({ locale: "en" }),
    });

    const ctaElements = findElements(
      tree,
      (el) => el.type === FinalDownloadCta,
    );
    expect(ctaElements).toHaveLength(1);
    expect((ctaElements[0].props as { version: string | null }).version).toBe(
      "2.6.0",
    );

    const jsonLdScripts = findElements(
      tree,
      (el) =>
        el.type === "script" &&
        (el.props as { type?: string }).type === "application/ld+json",
    );
    expect(jsonLdScripts).toHaveLength(1);
    const schemas = JSON.parse(
      (
        jsonLdScripts[0].props as {
          dangerouslySetInnerHTML: { __html: string };
        }
      ).dangerouslySetInnerHTML.__html,
    ) as Array<{ "@type"?: string; softwareVersion?: string }>;
    const softwareApp = schemas.find(
      (entry) => entry["@type"] === "SoftwareApplication",
    );
    expect(softwareApp?.softwareVersion).toBe("2.6.0");
  });

  it("renders the landing page without crashing when the release feed fails", async () => {
    getDesktopStableVersionMock.mockRejectedValue(new Error("socket closed"));

    const tree = await LandingPage({
      params: Promise.resolve({ locale: "en" }),
    });
    expect(tree).toBeTruthy();

    const ctaElements = findElements(
      tree,
      (el) => el.type === FinalDownloadCta,
    );
    expect(ctaElements).toHaveLength(1);
    expect(
      (ctaElements[0].props as { version: string | null }).version,
    ).toBeNull();
  });

  // A missing key does not fail the build — next-intl falls back to echoing the
  // key path, so an untranslated locale ships looking like `landing.hero.title`.
  // Comparing every leaf path against the default locale is what catches it.
  const leafPaths = (value: unknown, prefix = ""): string[] => {
    if (Array.isArray(value)) {
      return value.flatMap((item, i) => leafPaths(item, `${prefix}[${i}]`));
    }
    if (value && typeof value === "object") {
      return Object.entries(value).flatMap(([key, child]) =>
        leafPaths(child, prefix ? `${prefix}.${key}` : key),
      );
    }
    return [prefix];
  };

  const expectedPaths = leafPaths(enMessages).sort();

  it.each(routing.locales.filter((locale) => locale !== routing.defaultLocale))(
    "keeps every message key aligned between en and %s",
    (locale) => {
      expect(leafPaths(messagesByLocale[locale]).sort()).toEqual(expectedPaths);
    },
  );

  it.each(routing.locales)("has a message file for %s", (locale) => {
    expect(messagesByLocale[locale]).toBeDefined();
  });
});
