"use client";

import { ArrowRight, Download } from "lucide-react";
import { useLocale } from "next-intl";

import { GlassButton } from "@/components/liquid-glass";
import { Link } from "@/i18n/navigation";
import { getTryHref } from "@/lib/try-site";

export type HeroDownloadCtaLabels = {
  primary: string;
  otherPlatforms: string;
  /** Secondary button to the in-browser demo; omitted when absent. */
  tryOnline?: string;
};

type Props = {
  labels: HeroDownloadCtaLabels;
  fullWidth?: boolean;
  /** Render contrast tokens for an always-dark hero stage (e.g. Obsidian Keynote card). */
  darkSurface?: boolean;
};

export function HeroDownloadCta({
  labels,
  fullWidth = false,
  darkSurface = false,
}: Props) {
  const locale = useLocale();

  return (
    <div
      className={
        fullWidth
          ? "flex w-full flex-col items-stretch gap-4"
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
        <GlassButton
          asChild
          material="tinted"
          size="lg"
          icon={<Download className="size-4" strokeWidth={2} />}
          iconPosition="start"
          className={
            fullWidth
              ? "w-full bg-[#0071e3] text-white"
              : "bg-[#0071e3] text-white"
          }
        >
          <Link href="/download">{labels.primary}</Link>
        </GlassButton>

        {labels.tryOnline && (
          <GlassButton
            asChild
            material="clear"
            size="lg"
            tint={darkSurface ? 0.14 : 0.2}
            className={
              [fullWidth ? "w-full" : "", darkSurface ? "text-white" : ""]
                .filter(Boolean)
                .join(" ") || undefined
            }
          >
            <Link href={getTryHref(locale)} prefetch={false}>
              {labels.tryOnline}
            </Link>
          </GlassButton>
        )}
      </div>

      <div
        className={
          darkSurface
            ? "flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13.5px] font-medium text-[#2997ff]"
            : "flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13.5px] font-medium text-[#0071e3] dark:text-[#2997ff]"
        }
      >
        <Link
          href="/download"
          className="group inline-flex items-center gap-1 transition-opacity hover:opacity-80"
        >
          <span>{labels.otherPlatforms}</span>
          <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
