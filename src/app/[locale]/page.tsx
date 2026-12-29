import { getTranslations } from "next-intl/server";

import { ComparisonSection } from "@/components/landing/ComparisonSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { FeaturesSection } from "@/components/landing/FeaturesSection";
import { FinalDownloadCta } from "@/components/landing/FinalDownloadCta";
import { Footer } from "@/components/landing/Footer";
import { HeroSection } from "@/components/landing/HeroSection";
import { HomeLocaleRedirect } from "@/components/landing/LangSwitcher";
import { Navigation } from "@/components/landing/Navigation";
import { QuickStartSection } from "@/components/landing/QuickStartSection";
import { browserLocaleMap } from "@/i18n/browser-locales";
import { localePathPrefix, metaFor } from "@/i18n/locale-meta";
import { routing } from "@/i18n/routing";
import { fetchGitHubStars } from "@/lib/github-stars";
import {
  getAndroidPrimaryDownloadUrl,
  getAndroidRelease,
} from "@/lib/mobile-releases";
import { getDesktopStableVersion } from "@/lib/release-feed/flarerelease-downloads";
import { siteConfig } from "@/lib/site-config";

// Prerender as ISR (regenerate at most hourly) instead of rendering per request.
export const revalidate = 3600;

type LandingPageProps = {
  params: Promise<{ locale: string }>;
};

const homeRedirectScript = String.raw`(() => {
  if (location.pathname !== "/") return;
  const saved = document.cookie.match(/(?:^|;\s*)NEXT_LOCALE=([^;]+)/)?.[1];
  let locale = ${JSON.stringify(routing.locales)}.includes(saved) ? saved : null;
  if (!locale) {
    const aliases = new Map(${JSON.stringify([...browserLocaleMap])});
    for (const language of navigator.languages?.length ? navigator.languages : [navigator.language]) {
      const tag = language.toLowerCase();
      locale = aliases.get(tag) || aliases.get(tag.split("-", 2).join("-")) || aliases.get(tag.split("-")[0]);
      if (locale) break;
    }
  }
  if (locale && locale !== ${JSON.stringify(routing.defaultLocale)}) {
    location.replace("/" + locale + location.search + location.hash);
  }
})();`;

const LandingPage = async ({ params }: LandingPageProps) => {
  const { locale } = await params;

  const [
    latestVersion,
    starsResult,
    androidRelease,
    tFaq,
    tHow,
    tSeo,
    features,
  ] = await Promise.all([
    getDesktopStableVersion().catch(() => null),
    fetchGitHubStars(),
    getAndroidRelease(),
    getTranslations({ locale, namespace: "landing.faq" }),
    getTranslations({ locale, namespace: "landing.howItWorks" }),
    getTranslations({ locale, namespace: "seo" }),
    getTranslations({ locale, namespace: "landing.features" }),
  ]);
  const stars = starsResult.stars;

  const versionForSchema = latestVersion ?? undefined;

  const baseUrl = siteConfig.url.replace(/\/$/, "");
  const pageUrl = `${baseUrl}${localePathPrefix(locale) || "/"}`;
  const ogImage = `${baseUrl}${metaFor(locale).ogImage}`;
  const logoUrl = `${baseUrl}/favicon/apple-touch-icon.png`;
  // Deliberately distinct from `seo.description`: this one describes the
  // product for the SoftwareApplication schema, not for a search snippet.
  const softwareDescription = tSeo("softwareDescription");

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "UniClipboard",
    description: softwareDescription,
    applicationCategory: "ProductivityApplication",
    operatingSystem: "macOS, Windows, Linux, iOS, Android",
    url: baseUrl,
    image: ogImage,
    inLanguage: metaFor(locale).inLanguage,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    softwareVersion: versionForSchema,
    license: "https://www.gnu.org/licenses/agpl-3.0.html",
    downloadUrl: "https://github.com/UniClipboard/UniClipboard/releases/latest",
    sameAs: ["https://github.com/UniClipboard/UniClipboard"],
    ...(stars !== null && stars > 0
      ? {
          interactionStatistic: {
            "@type": "InteractionCounter",
            interactionType: { "@type": "LikeAction" },
            userInteractionCount: stars,
            name: "GitHub stars",
          },
        }
      : {}),
  };

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "UniClipboard",
    url: baseUrl,
    logo: logoUrl,
    description: softwareDescription,
    sameAs: ["https://github.com/UniClipboard/UniClipboard"],
    contactPoint: {
      "@type": "ContactPoint",
      email: "hello@uniclipboard.app",
      contactType: "customer support",
      availableLanguage: ["English", "Chinese"],
    },
  };

  const webSiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "UniClipboard",
    url: baseUrl,
    inLanguage: metaFor(locale).inLanguage,
    publisher: { "@type": "Organization", name: "UniClipboard", url: baseUrl },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({
      "@type": "Question",
      name: tFaq(`item${i}.q`),
      acceptedAnswer: {
        "@type": "Answer",
        text: tFaq(`item${i}.a`),
      },
    })),
  };

  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: tHow("title"),
    description: tHow("title"),
    inLanguage: metaFor(locale).inLanguage,
    totalTime: "PT1M",
    supply: [],
    tool: [
      { "@type": "HowToTool", name: "macOS, Windows, or Linux device" },
      { "@type": "HowToTool", name: "UniClipboard app" },
    ],
    step: [1, 2, 3].map((i) => ({
      "@type": "HowToStep",
      position: i,
      name:
        i === 3
          ? `${tHow("step3Title")} (${tHow("optional")})`
          : tHow(`step${i}Title`),
      text:
        i === 2
          ? tHow("step2Desc", {
              shortcut:
                "Control+Command+V (macOS) / Ctrl+Alt+V (Windows, Linux)",
            })
          : tHow(`step${i}Desc`),
      url: `${pageUrl}#how-it-works`,
    })),
  };

  return (
    <div className="apple-surface min-h-screen bg-[var(--bento-canvas)] text-[var(--apple-ink)]">
      {locale === routing.defaultLocale && (
        <>
          <script dangerouslySetInnerHTML={{ __html: homeRedirectScript }} />
          <HomeLocaleRedirect />
        </>
      )}
      <Navigation
        featureMenu={{
          label: features("eyebrow"),
          items: [
            { href: "#features", label: features("h1.eyebrow") },
            { href: "#floating-stack", label: features("stack.name") },
            { href: "#sync", label: features("h2.eyebrow") },
            { href: "#action-cue", label: features("cue.name") },
            { href: "#actions", label: features("actions.eyebrow") },
            { href: "#local-control", label: features("control.eyebrow") },
            { href: "#cli", label: "unic CLI" },
            { href: "#how-it-works", label: tHow("eyebrow") },
          ],
        }}
      />
      <main className="landing-home">
        <HeroSection
          stars={stars}
          androidUrl={getAndroidPrimaryDownloadUrl(androidRelease)}
        />
        <FeaturesSection />
        <QuickStartSection />
        <ComparisonSection />
        <FaqSection />
        <FinalDownloadCta version={latestVersion} />
      </main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            orgSchema,
            webSiteSchema,
            softwareSchema,
            faqSchema,
            howToSchema,
          ]),
        }}
      />
    </div>
  );
};

export default LandingPage;
