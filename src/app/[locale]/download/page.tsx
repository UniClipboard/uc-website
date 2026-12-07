import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { JsonLd } from "@/components/article/sections";
import {
  type PlatformBlock,
  PlatformBlocks,
} from "@/components/download/PlatformBlocks";
import { AnimateIn } from "@/components/landing/AnimateIn";
import { BrandLogo } from "@/components/landing/BrandLogo";
import {
  FaqAccordion,
  type FaqItem as AccordionFaqItem,
} from "@/components/landing/FaqAccordion";
import { Footer } from "@/components/landing/Footer";
import { GlassLinkButton } from "@/components/landing/GlassLinkButton";
import { Navigation } from "@/components/landing/Navigation";
import { PlatformGlyph } from "@/components/landing/PlatformGlyphs";
import {
  localeAlternates,
  localePathPrefix,
  metaFor,
} from "@/i18n/locale-meta";
import { Link } from "@/i18n/navigation";
import { getDocsHref } from "@/lib/docs-href";
import {
  buildMobileGroups,
  IOS_APP_STORE_URL,
  IOS_RELEASE,
  IOS_TESTFLIGHT_URL,
} from "@/lib/mobile-releases";
import { FALLBACK_RELEASE_URL } from "@/lib/release-feed/fetch-stable-release";
import {
  getAndroidDownloadRelease,
  getDesktopDownloadRelease,
} from "@/lib/release-feed/flarerelease-downloads";
import { siteConfig } from "@/lib/site-config";

type LocaleParam = { params: Promise<{ locale: string }> };

type GroupOS = "mac" | "win" | "linux";

function fmtPublished(iso: string | null, locale: string): string | null {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return new Intl.DateTimeFormat(metaFor(locale).dateLocale, {
      year: "numeric",
      month: "long",
      day: "numeric",
      // The feed publishes a UTC instant; the release is dated in UTC, so the
      // label must not shift a day with the build machine's timezone.
      timeZone: "UTC",
    }).format(d);
  } catch {
    return iso;
  }
}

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
  const [t, tLandingFaq, release, androidRelease] = await Promise.all([
    getTranslations({ locale, namespace: "downloadPage" }),
    getTranslations({ locale, namespace: "landing.faq" }),
    getDesktopDownloadRelease(),
    getAndroidDownloadRelease(),
  ]);
  const version = release?.version ?? null;
  const releasePageUrl = release?.releasePageUrl ?? FALLBACK_RELEASE_URL;
  const docsHref = getDocsHref(locale);

  const baseUrl = siteConfig.url.replace(/\/$/, "");
  const homePath = localePathPrefix(locale) || "/";
  const canonical = `${localePathPrefix(locale)}/download`;
  const pageUrl = `${baseUrl}${canonical}`;

  const archLabels = {
    mac: { arm64: t("direct.archArm"), amd64: t("direct.archIntel") },
    win: { arm64: "ARM64", amd64: t("direct.archX64") },
    linux: { arm64: "ARM64", amd64: t("direct.archX64") },
  };
  const minOSLabels = {
    mac: t("direct.minOSMac"),
    win: t("direct.minOSWin"),
  };

  const groupedItems: Record<GroupOS, PlatformBlock["items"]> = {
    mac: [],
    win: [],
    linux: [],
  };
  for (const { os, arch, ext, url } of release?.downloads ?? []) {
    const label = archLabels[os][arch];
    const portable = os === "win" && ext === ".zip";
    groupedItems[os].push({
      arch: portable ? `${label} ${t("direct.winPortableLabel")}` : label,
      ext,
      url,
      minOS: os === "linux" ? undefined : minOSLabels[os],
      hint: portable ? t("direct.winPortableHint") : undefined,
      recommended:
        (os === "mac" && arch === "arm64") ||
        (os === "win" && arch === "amd64" && !portable),
    });
  }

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
    androidRelease,
  );

  const iosMobileGroup = mobileGroups.find((g) => g.os === "ios");
  const androidMobileGroup = mobileGroups.find((g) => g.os === "android");

  const platformBlocks: PlatformBlock[] = [
    {
      os: "mac",
      label: t("direct.platformMacOS"),
      description: t("direct.blockMacDescription"),
      items: groupedItems.mac,
    },
    {
      os: "win",
      label: t("direct.platformWindows"),
      description: t("direct.blockWinDescription"),
      items: groupedItems.win,
    },
    {
      os: "linux",
      label: t("direct.platformLinux"),
      description: t("direct.blockLinuxDescription"),
      items: groupedItems.linux,
    },
    {
      os: "android",
      label: t("direct.platformAndroid"),
      description: t("direct.blockAndroidDescription"),
      items: androidMobileGroup?.items ?? [],
      footerVersion: androidRelease?.version ?? null,
      footerReleaseUrl:
        androidRelease?.releasePageUrl ??
        "https://github.com/UniClipboard/UniClipboard/releases?q=android%2Fv",
    },
    {
      os: "ios",
      label: t("direct.platformIOS"),
      description: t("direct.blockIosDescription"),
      betaLabel: iosMobileGroup?.betaLabel,
      items: [],
      footerVersion: IOS_RELEASE.version,
      footerReleaseUrl: IOS_APP_STORE_URL,
    },
    {
      os: "cli",
      label: t("direct.platformCli"),
      description: t("direct.blockCliDescription"),
      items: [],
      installLabel: t("direct.cliInstallLabel"),
      installCommand: "npm install -g @uniclipboard/cli",
      cliExamplesLabel: t("direct.cliExamplesLabel"),
      cliExamples: ["unic send --to all -f ./photos", "unic recv 482913"],
      scriptSourceLabel: t("direct.cliSourceLabel"),
      scriptSourceUrl:
        "https://github.com/UniClipboard/UniClipboard/tree/main/app/service",
    },
  ];

  const publishedAtLabel = fmtPublished(release?.publishedAt ?? null, locale);
  const isDegraded = !release?.downloads.length;

  const sysReqRows = t.raw("sysreq.rows") as SysReqRow[];
  const faqItems = t.raw("faq.items") as FaqItem[];
  const accordionFaqItems: AccordionFaqItem[] = faqItems.map((item) => ({
    q: item.q,
    a: item.a,
  }));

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
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <div className="apple-surface min-h-screen bg-[var(--bento-canvas)] text-[var(--apple-ink)]">
      <Navigation />
      <main>
        {/* Obsidian Keynote Hero Frame (above-the-fold SSR-visible, no AnimateIn) */}
        <section className="pt-[88px] pb-8 md:pt-[96px] md:pb-12">
          <div className="landing-shell">
            <div className="relative isolate overflow-hidden rounded-[32px] border border-white/[0.1] bg-[#07070a] px-6 pt-8 pb-8 text-[#f5f5f7] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.55)] md:rounded-[40px] md:px-12 md:pt-11 md:pb-11 lg:px-14">
              {/* Luminous sapphire radial aura */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 -z-20"
                style={{
                  background:
                    "radial-gradient(62% 55% at 50% 0%, rgba(41, 151, 255, 0.28) 0%, rgba(99, 102, 241, 0.12) 44%, transparent 78%), radial-gradient(40% 42% at 88% 72%, rgba(56, 189, 248, 0.12) 0%, transparent 70%)",
                }}
              />
              {/* Optical grid for Liquid Glass button rim refraction */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 -z-10"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)",
                  backgroundSize: "44px 44px",
                  maskImage:
                    "radial-gradient(ellipse 75% 65% at 50% 28%, black 18%, transparent 82%)",
                  WebkitMaskImage:
                    "radial-gradient(ellipse 75% 65% at 50% 28%, black 18%, transparent 82%)",
                }}
              />

              {/* Breadcrumb + Version Telemetry Row */}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <nav
                  aria-label="Breadcrumb"
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-white/60"
                >
                  <Link href="/" className="transition-colors hover:text-white">
                    {t("breadcrumbHome")}
                  </Link>
                  <ChevronRight
                    className="size-3.5 text-white/35"
                    aria-hidden
                  />
                  <span className="text-white/90">
                    {t("breadcrumbCurrent")}
                  </span>
                </nav>

                {version ? (
                  <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.06] px-3.5 py-1.5 text-[12px] text-white/85 backdrop-blur-md">
                    <span
                      aria-hidden
                      className="inline-block size-1.5 rounded-full bg-emerald-400"
                      style={{
                        boxShadow: "0 0 0 3px rgba(52, 211, 153, 0.22)",
                        animation: "uc-dot-pulse 2s ease-in-out infinite",
                      }}
                    />
                    <span className="font-mono font-semibold text-white">
                      <bdi dir="ltr">v{version}</bdi>
                    </span>
                    <span className="text-white/40" aria-hidden>
                      ·
                    </span>
                    <span className="text-white/75">{t("hero.stableTag")}</span>
                    {publishedAtLabel && (
                      <>
                        <span
                          className="hidden text-white/40 sm:inline"
                          aria-hidden
                        >
                          ·
                        </span>
                        <span className="hidden text-white/60 sm:inline">
                          {publishedAtLabel}
                        </span>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.06] px-3.5 py-1.5 text-[12px] text-white/75 backdrop-blur-md">
                    {t("hero.eyebrow")}
                  </div>
                )}
              </div>

              {/* Main Heading + Action Row */}
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-[720px]">
                  <p className="mb-2.5 text-[12.5px] font-semibold tracking-[0.06em] text-[#2997ff] uppercase">
                    {t("hero.eyebrow")}
                  </p>
                  <h1
                    className="text-white"
                    style={{
                      fontSize: "clamp(2.25rem, 5vw, 3.65rem)",
                      fontWeight: 600,
                      letterSpacing: "-0.038em",
                      lineHeight: 1.06,
                      textWrap: "balance",
                    }}
                  >
                    {t("hero.title")}
                  </h1>
                  <p
                    className="mt-4 text-white/70"
                    style={{
                      fontSize: "clamp(1rem, 1.5vw, 1.15rem)",
                      lineHeight: 1.55,
                      maxWidth: 620,
                      textWrap: "pretty",
                    }}
                  >
                    {version
                      ? t("hero.subtitle")
                      : t("hero.releaseUnavailable")}
                  </p>
                </div>

                <div className="shrink-0">
                  <GlassLinkButton
                    href={releasePageUrl}
                    external
                    material="clear"
                    size="md"
                    tint={0.14}
                    icon={<ArrowUpRight className="size-4" />}
                    iconPosition="end"
                    className="text-white"
                  >
                    {t("hero.openLatest")}
                  </GlassLinkButton>
                </div>
              </div>

              {/* Quick Platform Jump Bar + Trust Badges */}
              <div className="mt-8 flex flex-col gap-4 border-t border-white/[0.1] pt-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  {platformBlocks.map((block) => (
                    <a
                      key={block.os}
                      href={`#platform-${block.os}`}
                      className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.06] px-3.5 py-1.5 text-[12.5px] font-medium text-white/90 backdrop-blur-md transition-all hover:border-[#2997ff]/50 hover:bg-white/[0.12] hover:text-white"
                    >
                      <PlatformGlyph os={block.os} size={14} />
                      <span>{block.label}</span>
                    </a>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-white/60">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="size-3.5 text-[#2997ff]" aria-hidden />
                    {t("hero.badgeFree")}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck
                      className="size-3.5 text-emerald-400"
                      aria-hidden
                    />
                    {t("hero.badgeEncrypted")}
                  </span>
                  <span className="hidden sm:inline">
                    {t("hero.badgeSignedMac")}
                  </span>
                  <span className="hidden sm:inline">
                    {t("hero.badgeSignedWin")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Direct Downloads — All-Platform Bento Matrix */}
        <section id="direct" className="py-10 md:py-16">
          <div className="landing-shell">
            <div className="mb-8 flex flex-col gap-3 md:mb-10 md:flex-row md:items-end md:justify-between">
              <div className="max-w-[680px]">
                <p className="text-[13px] font-semibold tracking-[0.04em] text-[#0071e3] uppercase dark:text-[#2997ff]">
                  {t("direct.eyebrow")}
                </p>
                <h2
                  className="mt-2 text-[#1d1d1f] dark:text-[#f5f5f7]"
                  style={{
                    fontSize: "clamp(1.75rem, 3.8vw, 2.5rem)",
                    fontWeight: 600,
                    letterSpacing: "-0.032em",
                    lineHeight: 1.1,
                    textWrap: "balance",
                  }}
                >
                  {t("direct.title")}
                </h2>
                <p className="mt-3 text-[15.5px] leading-[1.6] text-[#6e6e73] dark:text-[#a1a1a6]">
                  {t("direct.description")}
                </p>
              </div>
              {isDegraded && (
                <p className="inline-flex w-fit rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-[13px] font-medium text-amber-700 dark:text-amber-300">
                  {t("direct.degradedNotice")}
                </p>
              )}
            </div>

            <PlatformBlocks
              blocks={platformBlocks}
              version={version}
              fallbackUrl={releasePageUrl}
              labels={{
                detected: t("direct.detectedBadge"),
                downloadAction: t("direct.downloadAction"),
                noDownloads: t("direct.noDownloads"),
                downloadsUnavailable: t("direct.downloadsUnavailable"),
                copy: t("pkg.copy"),
                copied: t("pkg.copied"),
                fallback: t("direct.fallback"),
                versionPrefix: t("hero.versionLabel"),
              }}
              iosTestFlight={{
                labels: {
                  appStoreCta: t("direct.iosTestFlight.appStoreCta"),
                  fallbackTitle: t("direct.iosTestFlight.fallbackTitle"),
                  joinCta: t("direct.iosTestFlight.joinCta"),
                  joinHint: t("direct.iosTestFlight.joinHint"),
                  shareLabel: t("direct.iosTestFlight.shareLabel"),
                  copy: t("direct.iosTestFlight.copy"),
                  copied: t("direct.iosTestFlight.copied"),
                },
                appStoreUrl: IOS_APP_STORE_URL,
                testFlightUrl: IOS_TESTFLIGHT_URL,
              }}
            />
          </div>
        </section>

        {/* System Requirements */}
        <section id="system-requirements" className="py-10 md:py-16">
          <div className="landing-shell">
            <div className="mb-8 max-w-[680px] md:mb-10">
              <AnimateIn variant="fade-in" duration={0.45}>
                <p className="text-[13px] font-semibold tracking-[0.04em] text-[#0071e3] uppercase dark:text-[#2997ff]">
                  {t("sysreq.eyebrow")}
                </p>
              </AnimateIn>
              <AnimateIn delay={0.05} duration={0.55}>
                <h2
                  className="mt-2 text-[#1d1d1f] dark:text-[#f5f5f7]"
                  style={{
                    fontSize: "clamp(1.75rem, 3.8vw, 2.5rem)",
                    fontWeight: 600,
                    letterSpacing: "-0.032em",
                    lineHeight: 1.1,
                    textWrap: "balance",
                  }}
                >
                  {t("sysreq.title")}
                </h2>
              </AnimateIn>
              <AnimateIn delay={0.1} duration={0.5}>
                <p className="mt-3 text-[15.5px] leading-[1.6] text-[#6e6e73] dark:text-[#a1a1a6]">
                  {t("sysreq.description")}
                </p>
              </AnimateIn>
            </div>

            <AnimateIn delay={0.12} duration={0.55}>
              <div className="bento-tile overflow-hidden">
                {/* Desktop table */}
                <div className="hidden md:block">
                  <table className="w-full table-fixed border-collapse text-start">
                    <thead>
                      <tr className="border-b border-[var(--bento-border)] bg-[var(--bento-tile-muted)]/60 font-mono text-[11px] tracking-[0.06em] text-[#86868b] uppercase">
                        <th className="w-[150px] px-6 py-4 font-medium">
                          {t("sysreq.colPlatform")}
                        </th>
                        <th className="px-6 py-4 font-medium">
                          {t("sysreq.colMinOS")}
                        </th>
                        <th className="px-6 py-4 font-medium">
                          {t("sysreq.colArch")}
                        </th>
                        <th className="w-[150px] px-6 py-4 font-medium">
                          {t("sysreq.colMemory")}
                        </th>
                        <th className="w-[120px] px-6 py-4 font-medium">
                          {t("sysreq.colDisk")}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {sysReqRows.map((row, i) => (
                        <tr
                          key={row.platform}
                          className={
                            i < sysReqRows.length - 1
                              ? "border-b border-[var(--bento-border)]"
                              : ""
                          }
                        >
                          <td className="px-6 py-4.5 align-top font-mono text-[13.5px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                            {row.platform}
                          </td>
                          <td className="px-6 py-4.5 align-top text-[14px] text-[#1d1d1f] dark:text-[#f5f5f7]">
                            {row.minOS}
                          </td>
                          <td className="px-6 py-4.5 align-top text-[13.5px] text-[#6e6e73] dark:text-[#a1a1a6]">
                            {row.arch}
                          </td>
                          <td className="px-6 py-4.5 align-top font-mono text-[12.5px] text-[#6e6e73] dark:text-[#a1a1a6]">
                            {row.memory}
                          </td>
                          <td className="px-6 py-4.5 align-top font-mono text-[12.5px] text-[#6e6e73] dark:text-[#a1a1a6]">
                            {row.disk}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile cards */}
                <div className="divide-y divide-[var(--bento-border)] md:hidden">
                  {sysReqRows.map((row) => (
                    <div key={row.platform} className="px-5 py-5">
                      <div className="font-mono text-[14.5px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                        {row.platform}
                      </div>
                      <dl className="mt-3 space-y-2.5 text-[13.5px]">
                        <div className="flex flex-col gap-0.5">
                          <dt className="font-mono text-[10.5px] tracking-[0.06em] text-[#86868b] uppercase">
                            {t("sysreq.colMinOS")}
                          </dt>
                          <dd className="text-[#1d1d1f] dark:text-[#f5f5f7]">
                            {row.minOS}
                          </dd>
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <dt className="font-mono text-[10.5px] tracking-[0.06em] text-[#86868b] uppercase">
                            {t("sysreq.colArch")}
                          </dt>
                          <dd className="text-[#6e6e73] dark:text-[#a1a1a6]">
                            {row.arch}
                          </dd>
                        </div>
                        <div className="grid grid-cols-2 gap-3 pt-1">
                          <div className="rounded-[12px] bg-[var(--bento-tile-muted)] px-3 py-2">
                            <dt className="font-mono text-[10px] tracking-[0.06em] text-[#86868b] uppercase">
                              {t("sysreq.colMemory")}
                            </dt>
                            <dd className="mt-0.5 font-mono text-[12.5px] text-[#1d1d1f] dark:text-[#f5f5f7]">
                              {row.memory}
                            </dd>
                          </div>
                          <div className="rounded-[12px] bg-[var(--bento-tile-muted)] px-3 py-2">
                            <dt className="font-mono text-[10px] tracking-[0.06em] text-[#86868b] uppercase">
                              {t("sysreq.colDisk")}
                            </dt>
                            <dd className="mt-0.5 font-mono text-[12.5px] text-[#1d1d1f] dark:text-[#f5f5f7]">
                              {row.disk}
                            </dd>
                          </div>
                        </div>
                      </dl>
                    </div>
                  ))}
                </div>
              </div>
            </AnimateIn>
          </div>
        </section>

        {/* Older Versions & Changelog Banner */}
        <section id="older" className="py-8 md:py-12">
          <div className="landing-shell">
            <AnimateIn duration={0.55}>
              <div className="bento-tile-accent flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between md:p-10">
                <div className="max-w-[560px]">
                  <p className="text-[12.5px] font-semibold tracking-[0.05em] text-[#0071e3] uppercase dark:text-[#2997ff]">
                    {t("older.eyebrow")}
                  </p>
                  <h2
                    className="mt-2 text-[#1d1d1f] dark:text-[#f5f5f7]"
                    style={{
                      fontSize: "clamp(1.5rem, 3vw, 2.1rem)",
                      fontWeight: 600,
                      letterSpacing: "-0.03em",
                      lineHeight: 1.12,
                    }}
                  >
                    {t("older.title")}
                  </h2>
                  <p className="mt-2.5 text-[15px] leading-[1.6] text-[#6e6e73] dark:text-[#a1a1a6]">
                    {t("older.description")}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <GlassLinkButton
                    href="/changelog"
                    material="tinted"
                    size="md"
                    icon={<ArrowRight className="size-4" />}
                    iconPosition="end"
                    className="bg-[#0071e3] text-white"
                  >
                    {t("older.changelogCta")}
                  </GlassLinkButton>
                  <a
                    href="https://github.com/UniClipboard/UniClipboard/releases"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-1.5 rounded-full border border-black/[0.1] bg-white/85 px-4 text-[13.5px] font-medium text-[#1d1d1f] backdrop-blur-md transition-colors hover:bg-white dark:border-white/[0.14] dark:bg-white/[0.08] dark:text-[#f5f5f7] dark:hover:bg-white/[0.14]"
                  >
                    <span>{t("older.allReleasesCta")}</span>
                    <ArrowUpRight className="size-4" aria-hidden />
                  </a>
                </div>
              </div>
            </AnimateIn>
          </div>
        </section>

        {/* Download FAQ — Sticky 5+7 Bento Layout matching Homepage */}
        <section id="faq" className="pt-10 pb-20 md:pt-16 md:pb-28">
          <div className="landing-shell">
            <div className="grid items-start gap-8 md:grid-cols-12 md:gap-6">
              <div className="md:sticky md:top-24 md:col-span-5">
                <div className="bento-tile p-7 md:p-8">
                  <p className="text-[13px] font-semibold tracking-[0.04em] text-[#0071e3] uppercase dark:text-[#2997ff]">
                    {t("faq.eyebrow")}
                  </p>
                  <h2
                    className="mt-2.5 mb-6 text-[#1d1d1f] dark:text-[#f5f5f7]"
                    style={{
                      fontSize: "clamp(1.85rem, 3.6vw, 2.45rem)",
                      fontWeight: 600,
                      letterSpacing: "-0.032em",
                      lineHeight: 1.1,
                    }}
                  >
                    {t("faq.title")}
                  </h2>

                  <div className="flex items-start gap-4 rounded-[20px] border border-[var(--bento-border)] bg-[var(--bento-tile-muted)] p-4.5">
                    <div className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]">
                      <BrandLogo size={24} variant="glyph" blink />
                    </div>
                    <div className="text-[14px] leading-[1.55] text-[#6e6e73] dark:text-[#a1a1a6]">
                      <p>{tLandingFaq("docsHelpLede")}</p>
                      <a
                        href={docsHref}
                        className="mt-2 inline-flex items-center gap-1 font-medium text-[#0071e3] transition-opacity hover:opacity-80 dark:text-[#2997ff]"
                      >
                        <span>{tLandingFaq("docsHelpCta")}</span>
                        <ArrowUpRight className="size-3.5" aria-hidden />
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <div className="md:col-span-7">
                <FaqAccordion items={accordionFaqItems} />
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <JsonLd data={[softwareSchema, breadcrumbSchema, faqSchema]} />
    </div>
  );
}
