import type { Metadata } from "next";

import {
  changelogDetailMetadata,
  ChangelogDetailView,
} from "@/components/changelog/ChangelogDetailView";
import { getAllReleaseVersions } from "@/db/releases";
import { routing } from "@/i18n/routing";

type PageProps = { params: Promise<{ locale: string; version: string }> };

export const revalidate = 86400;

export async function generateStaticParams() {
  const versions = await getAllReleaseVersions("ios");
  return versions.flatMap((row) =>
    routing.locales.map((locale) => ({ locale, version: row.version })),
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, version } = await params;
  return changelogDetailMetadata(locale, version, "ios");
}

export default async function IosChangelogVersionPage({ params }: PageProps) {
  const { locale, version } = await params;
  return (
    <ChangelogDetailView locale={locale} version={version} product="ios" />
  );
}
