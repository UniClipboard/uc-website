import "@/styles/globals.css";

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Script from "next/script";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";

import { ScrollToTop } from "@/components/scroll-to-top";
import { ThemeProvider } from "@/components/theme-provider";
import { localeAlternates, metaFor } from "@/i18n/locale-meta";
import { routing } from "@/i18n/routing";
import { fontsFor } from "@/lib/fonts";
import { IOS_APP_STORE_ID } from "@/lib/mobile-releases";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

// Enumerate locales at build time so every `[locale]` page can be statically
// prerendered. Without this (plus `setRequestLocale` below) next-intl reads the
// locale from `headers()`, which forces the entire subtree into dynamic
// rendering — a full SSR on every request.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isDefault = locale === routing.defaultLocale;
  const canonicalUrl = isDefault ? "/" : `/${locale}`;

  const t = await getTranslations({ locale, namespace: "seo" });
  const title = t("title");
  const description = t("description");
  const keywords = t("keywords")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);

  const meta = metaFor(locale);
  const ogImage = {
    url: meta.ogImage,
    width: 1730,
    height: 909,
    alt: t("ogAlt"),
  };

  return {
    alternates: {
      canonical: canonicalUrl,
      languages: localeAlternates("/"),
    },
    metadataBase: new URL(siteConfig.url),
    title: {
      default: title,
      template: t("titleTemplate"),
    },
    description,
    keywords,
    robots: { index: true, follow: true },
    itunes: {
      appId: IOS_APP_STORE_ID,
    },
    verification: {
      google: siteConfig.verification.google || undefined,
      ...(siteConfig.verification.yandex && {
        yandex: siteConfig.verification.yandex,
      }),
      other: {
        ...(siteConfig.verification.bing && {
          "msvalidate.01": siteConfig.verification.bing,
        }),
        ...(siteConfig.verification.baidu && {
          "baidu-site-verification": siteConfig.verification.baidu,
        }),
      },
    },
    openGraph: {
      url: siteConfig.url,
      title,
      description,
      siteName: siteConfig.brand,
      locale: meta.ogLocale,
      images: [ogImage],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

const RootLayout = async ({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) => {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Enables static rendering for this layout and all descendant pages: makes
  // next-intl resolve the locale from this value instead of `headers()`.
  setRequestLocale(locale);

  const gaId = siteConfig.analytics.gaMeasurementId;

  // Every page serialises the client messages into its HTML. Server-only or
  // page-scoped namespaces (`try`, `legal`) are omitted from the root payload.
  const messages = Object.fromEntries(
    Object.entries(await getMessages()).filter(
      ([ns]) => ns !== "try" && ns !== "legal",
    ),
  );

  return (
    <html
      lang={metaFor(locale).inLanguage}
      dir={metaFor(locale).dir}
      suppressHydrationWarning
    >
      <body className={cn("min-h-screen font-sans", fontsFor(locale))}>
        {process.env.NODE_ENV === "development" && (
          <Script src="/react-grab.global.js" strategy="lazyOnload" />
        )}
        {gaId && (
          <>
            <Script
              id="ga4-loader"
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            {/* No fixed page_location: gtag keeps a configured value for
                later history-based page_views, which would report every
                client-side navigation as the landing page. /try strips its
                secret-bearing fragment before this script runs (see
                FRAGMENT_CAPTURE_SCRIPT). */}
            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}', { send_page_view: true });
              `}
            </Script>
          </>
        )}
        <NextIntlClientProvider messages={messages}>
          <ScrollToTop />
          <ThemeProvider attribute="class">{children}</ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
};

export default RootLayout;
