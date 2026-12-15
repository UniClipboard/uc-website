import type { Metadata } from "next";

import {
  buildLegalMetadata,
  LegalPageLayout,
} from "@/components/legal/LegalPageLayout";

// Legal documents live in source control and change infrequently; keep them
// statically prerendered with a 24-hour ISR window.
export const revalidate = 86400;

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return buildLegalMetadata("privacy", locale);
}

export default async function PrivacyPolicyPage({ params }: PageProps) {
  const { locale } = await params;
  return <LegalPageLayout slug="privacy" locale={locale} />;
}
