import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  History,
} from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { JsonLd } from "@/components/article/sections";
import styles from "@/components/download/Download.module.css";
import {
  type PlatformBlock,
  PlatformBlocks,
} from "@/components/download/PlatformBlocks";
import { BrandLogo } from "@/components/landing/BrandLogo";
import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";
import { Link } from "@/i18n/intent-link";
import {
  localeAlternates,
  localePathPrefix,
  metaFor,
} from "@/i18n/locale-meta";
import { getDocsHref } from "@/lib/docs-href";
import {
  buildMobileGroups,
  IOS_APP_STORE_URL,
  IOS_TESTFLIGHT_URL,
} from "@/lib/mobile-releases";
import { FALLBACK_RELEASE_URL } from "@/lib/release-feed/fetch-stable-release";
import {
  getAndroidDownloadRelease,
  getDesktopDownloadRelease,
} from "@/lib/release-feed/flarerelease-downloads";
import { siteConfig } from "@/lib/site-config";

type LocaleParam = { params: Promise<{ locale: string }> };

export const revalidate = 1800;

export async function generateMetadata({
  params,
}: LocaleParam): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "downloadPage" });
  const canonical = `${localePathPrefix(locale)}/download`;
  const title = t("seoTitle");
  const description = t("seoDescription");
  const meta = metaFor(locale);
  const ogImage = {
    url: meta.ogImage,
    width: 1730,
    height: 909,
    alt: t("ogAlt"),
  };
  return {
    title,
    description,
    keywords: t("seoKeywords")
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean),
    alternates: {
      canonical,
      languages: localeAlternates("/download"),
    },
    openGraph: {
      title,
      description,
      url: `${siteConfig.url}${canonical}`,
      type: "website",
      siteName: siteConfig.brand,
      locale: meta.ogLocale,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

type SysReqRow = {
  platform: string;
  minOS: string;
  arch: string;
  memory: string;
  disk: string;
};

type FaqItem = { q: string; a: string };

export default async function DownloadPage({ params }: LocaleParam) {
  const { locale } = await params;
  const [t, hero, faq, release, android] = await Promise.all([
    getTranslations({ locale, namespace: "downloadPage" }),
    getTranslations({ locale, namespace: "landing.hero" }),
    getTranslations({ locale, namespace: "landing.faq" }),
    getDesktopDownloadRelease(),
    getAndroidDownloadRelease(),
  ]);
  const version = release?.version ?? null;
  const releasePageUrl = release?.releasePageUrl ?? FALLBACK_RELEASE_URL;
  const baseUrl = siteConfig.url.replace(/\/$/, "");
  const homePath = localePathPrefix(locale) || "/";
  const pageUrl = baseUrl + localePathPrefix(locale) + "/download";
  const sysReqRows = t.raw("sysreq.rows") as SysReqRow[];
  const faqItems = t.raw("faq.items") as FaqItem[];
  const requirements = (name: string) =>
    sysReqRows.find((row) => row.platform === name)?.minOS ?? "";
  const platformBlocks: PlatformBlock[] = (
    ["mac", "win", "linux"] as const
  ).map((os) => {
    const label =
      os === "mac"
        ? t("direct.platformMacOS")
        : os === "win"
          ? t("direct.platformWindows")
          : t("direct.platformLinux");
    const items = (release?.downloads ?? [])
      .filter((file) => file.os === os)
      .map((file) => {
        const portable = file.ext === ".zip";
        const arch =
          os === "mac"
            ? file.arch === "arm64"
              ? t("direct.archArm")
              : t("direct.archIntel")
            : file.arch === "arm64"
              ? "ARM64"
              : t("direct.archX64");
        return {
          arch: portable ? arch + " " + t("direct.winPortableLabel") : arch,
          ext: file.ext,
          url: file.url,
          hint: portable ? t("direct.winPortableHint") : undefined,
          recommended:
            os === "mac"
              ? file.arch === "arm64"
              : file.arch === "amd64" &&
                (os === "linux" ? file.ext === ".deb" : !portable),
        };
      });
    items.sort(
      (a, b) =>
        Number(b.recommended) - Number(a.recommended) ||
        Number(a.ext === ".zip") - Number(b.ext === ".zip"),
    );
    return {
      os,
      label,
      items,
      version,
      releaseUrl: releasePageUrl,
      title: t("installer.installer", { platform: label }),
      description:
        os === "linux"
          ? t("direct.blockLinuxDescription")
          : requirements(os === "win" ? "Windows" : "macOS"),
      downloadLabel: hero("downloadFor", { platform: label }),
      otherLabel: t("installer.other", { platform: label }),
    };
  });

  const mobileGroups = buildMobileGroups(
    {
      platformIOS: t("direct.platformIOS"),
      platformAndroid: t("direct.platformAndroid"),
      iosBetaBadge: t("direct.iosBetaBadge"),
      androidMinOS: t("direct.androidMinOS"),
      androidExtLabel: t("direct.androidExtLabel"),
      androidHintArm64: t("direct.androidHintArm64"),
      androidHintArmV7: t("direct.androidHintArmV7"),
      androidHintX64: t("direct.androidHintX64"),
      androidHintUniversal: t("direct.androidHintUniversal"),
    },
    android,
  );
  const androidLabel = t("direct.platformAndroid");
  platformBlocks.push(
    {
      os: "android",
      label: androidLabel,
      title: t("installer.androidTitle"),
      description: t("direct.blockAndroidDescription"),
      downloadLabel: hero("downloadFor", { platform: androidLabel }),
      otherLabel: t("installer.other", { platform: androidLabel }),
      items: mobileGroups.find((group) => group.os === "android")?.items ?? [],
      version: android?.version ?? null,
      releaseUrl:
        android?.releasePageUrl ??
        "https://github.com/UniClipboard/UniClipboard/releases?q=android%2Fv",
    },
    {
      os: "ios",
      label: t("direct.platformIOS"),
      title: t("installer.iosTitle"),
      description: requirements("iOS"),
      items: [],
    },
    {
      os: "cli",
      label: t("direct.platformCli"),
      title: t("installer.cliTitle"),
      description: t("direct.blockCliDescription"),
      items: [],
    },
  );
  const architecture = {
    q: t("installer.architecture"),
    a: t("installer.winArch") + " " + t("installer.macArch"),
  };
  const questions = [architecture, ...faqItems];
  const ogImage = `${baseUrl}${metaFor(locale).ogImage}`;

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "UniClipboard",
    description: t("seoDescription"),
    applicationCategory: "ProductivityApplication",
    operatingSystem: "macOS, Windows, Linux, iOS, Android",
    url: pageUrl,
    image: ogImage,
    inLanguage: metaFor(locale).inLanguage,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    softwareVersion: version ?? undefined,
    license: "https://www.gnu.org/licenses/agpl-3.0.html",
    downloadUrl: release?.downloads.length
      ? `${pageUrl}#direct`
      : releasePageUrl,
    sameAs: ["https://github.com/UniClipboard/UniClipboard"],
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: t("breadcrumbHome"),
        item: `${baseUrl}${homePath}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: t("breadcrumbCurrent"),
        item: pageUrl,
      },
    ],
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <div className="apple-surface min-h-screen bg-[var(--bento-canvas)] text-[var(--apple-ink)]">
      <Navigation />
      <main id="direct" className={styles.main}>
        <div className={styles.shell}>
          <div className={styles.masthead}>
            <h1>
              <span className={styles.logo}>
                <BrandLogo variant="glyph" size={46} />
              </span>
              {t("hero.title")}
            </h1>
            <Link className={styles.changelog} href="/changelog">
              {t("older.changelogCta")}
              <ArrowRight size={17} className="rtl:rotate-180" aria-hidden />
            </Link>
          </div>
          <PlatformBlocks
            blocks={platformBlocks}
            labels={{
              direct: t.raw("direct"),
              installer: t.raw("installer"),
              hero: t.raw("hero"),
              pkg: t.raw("pkg"),
            }}
            appStoreUrl={IOS_APP_STORE_URL}
            testFlightUrl={IOS_TESTFLIGHT_URL}
          />
          <details className={styles.row}>
            <summary>
              <BookOpen className={styles.rowIcon} aria-hidden />
              <strong>{t("installer.help")}</strong>
              <span>{t("installer.helpHint")}</span>
              <ChevronDown size={19} aria-hidden />
            </summary>
            <div className={styles.help}>
              <h2 id="system-requirements">{t("sysreq.eyebrow")}</h2>
              <div className={styles.requirements}>
                <table aria-labelledby="system-requirements">
                  <thead>
                    <tr>
                      <th>{t("sysreq.colPlatform")}</th>
                      <th>{t("sysreq.colMinOS")}</th>
                      <th>{t("sysreq.colArch")}</th>
                      <th>{t("sysreq.colMemory")}</th>
                      <th>{t("sysreq.colDisk")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sysReqRows.map((row) => (
                      <tr key={row.platform}>
                        <th scope="row">
                          <bdi>{row.platform}</bdi>
                        </th>
                        <td data-label={t("sysreq.colMinOS")}>{row.minOS}</td>
                        <td data-label={t("sysreq.colArch")}>
                          <bdi>{row.arch}</bdi>
                        </td>
                        <td data-label={t("sysreq.colMemory")}>{row.memory}</td>
                        <td data-label={t("sysreq.colDisk")}>{row.disk}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <h2 id="faq">{t("faq.title")}</h2>
              {questions.map(({ q, a }) => (
                <details className={styles.question} key={q}>
                  <summary>
                    {q}
                    <ChevronDown size={16} aria-hidden />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
              <a
                className={styles.changelog}
                href={getDocsHref(locale)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {faq("docsHelpCta")} <ArrowUpRight size={16} aria-hidden />
              </a>
            </div>
          </details>
          <a
            id="older"
            className={styles.row}
            href="https://github.com/UniClipboard/UniClipboard/releases"
            target="_blank"
            rel="noopener noreferrer"
          >
            <History className={styles.rowIcon} aria-hidden />
            <strong>{t("installer.history")}</strong>
            <span className={styles.external}>{t("older.source")}</span>
            <ArrowUpRight size={19} aria-hidden />
          </a>
        </div>
      </main>
      <Footer />
      <JsonLd data={[softwareSchema, breadcrumbSchema, faqSchema]} />
    </div>
  );
}
