import { useLocale } from "next-intl";

import { Link } from "@/i18n/navigation";
import { getTryHref } from "@/lib/try-site";

import { PixelArrowRight, PixelDownload } from "./PixelArt";

export type HeroDownloadCtaLabels = {
  primary: string;
  secondaryHow: string;
  otherPlatforms: string;
  /** Secondary button to the in-browser demo; omitted when absent. */
  tryOnline?: string;
};

type Props = {
  labels: HeroDownloadCtaLabels;
  fullWidth?: boolean;
};

export function HeroDownloadCta({ labels, fullWidth = false }: Props) {
  const locale = useLocale();
  const buttonClass = fullWidth
    ? "pixel-btn-primary flex w-full items-center justify-center gap-2 px-5 py-3.5 text-[15px] font-semibold"
    : "pixel-btn-primary inline-flex items-center gap-2 px-6 py-3 text-[14px] font-semibold";

  return (
    <div
      className={
        fullWidth
          ? "flex w-full flex-col items-stretch gap-3.5"
          : "flex flex-col items-center gap-4"
      }
    >
      <div
        className={
          fullWidth
            ? "flex w-full flex-col items-stretch gap-3"
            : "flex flex-wrap items-center justify-center gap-3.5"
        }
      >
        <Link href="/download" className={buttonClass}>
          <PixelDownload size={14} />
          <span>{labels.primary}</span>
          <PixelArrowRight size={13} />
        </Link>
        {labels.tryOnline && (
          <Link
            href={getTryHref(locale)}
            prefetch={false}
            className="pixel-btn-secondary inline-flex items-center justify-center px-6 py-3 text-[14px] font-semibold"
          >
            {labels.tryOnline}
          </Link>
        )}
      </div>

      <div
        className={
          fullWidth
            ? "text-muted-foreground flex items-center justify-center gap-2.5"
            : "text-muted-foreground flex items-center gap-2.5"
        }
        style={{ fontSize: fullWidth ? 13 : 12.5 }}
      >
        <Link
          href="/download"
          className="hover:text-foreground underline-offset-4 transition-colors hover:underline"
        >
          {labels.otherPlatforms}
        </Link>
        <span className="bg-muted2 inline-block size-1 shrink-0" aria-hidden />
        <Link
          href="/blog/whitepaper"
          className="hover:text-foreground underline-offset-4 transition-colors hover:underline"
        >
          {labels.secondaryHow}
        </Link>
      </div>
    </div>
  );
}
