import type { Metadata } from "next";

import {
  changelogHubMetadata,
  ChangelogHubView,
} from "@/components/changelog/ChangelogHubView";

type LocaleParam = { params: Promise<{ locale: string }> };

export const revalidate = 1800;

export async function generateMetadata({
  params,
}: LocaleParam): Promise<Metadata> {
  const { locale } = await params;
  return changelogHubMetadata(locale, "ios");
}

export default async function IosChangelogPage({ params }: LocaleParam) {
  const { locale } = await params;
  return <ChangelogHubView locale={locale} product="ios" />;
}
