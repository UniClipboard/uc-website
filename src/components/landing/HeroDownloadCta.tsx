"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";

import { Link } from "@/i18n/intent-link";
import { detectPlatform, type DownloadPlatform } from "@/lib/detect-platform";

type Props = {
  defaultLabel: string;
  desktopLabels: Record<Exclude<DownloadPlatform, "ios" | "android">, string>;
  iosLabel: string;
  iosHref: string;
  iosFallbackHref: string;
  iosFallbackLabel: string;
  iosFallbackPrefix: string;
  androidLabel: string;
  androidUrl: string;
};

export function HeroDownloadCta({
  defaultLabel,
  desktopLabels,
  iosLabel,
  iosHref,
  iosFallbackHref,
  iosFallbackLabel,
  iosFallbackPrefix,
  androidLabel,
  androidUrl,
}: Props) {
  const [target, setTarget] = useState<DownloadPlatform | null>(null);
  useEffect(() => {
    setTarget(detectPlatform());
  }, []);

  const buttonClass =
    "inline-flex min-h-12 max-w-full items-center justify-center gap-2.5 rounded-full bg-[#0064cc] px-6 py-3 text-[15px] font-semibold text-white shadow-[0_4px_12px_-5px_rgba(0,82,179,0.4)] transition-colors hover:bg-[#0056b3] active:bg-[#00478f]";
  const icon = <Download aria-hidden className="size-[18px] shrink-0" />;

  return (
    <>
      {target === "ios" || target === "android" ? (
        <a
          className={buttonClass}
          href={target === "ios" ? iosHref : androidUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {icon}
          {target === "ios" ? iosLabel : androidLabel}
        </a>
      ) : (
        <Link
          data-testid="hero-download"
          className={buttonClass}
          href={target ? `/download#platform-${target}` : "/download"}
        >
          {icon}
          {target ? desktopLabels[target] : defaultLabel}
        </Link>
      )}

      {target === "ios" && (
        <p className="order-last basis-full text-center text-[13px] text-[var(--apple-ink-secondary)]">
          {iosFallbackPrefix}{" "}
          <a
            href={iosFallbackHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block py-1 font-semibold text-[var(--apple-blue)] underline underline-offset-4"
          >
            {iosFallbackLabel}
          </a>
        </p>
      )}
    </>
  );
}
