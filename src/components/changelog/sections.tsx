import { Apple, Download, Monitor, Smartphone, Terminal } from "lucide-react";

import { platformLabel } from "@/db/releases";
import { type ReleaseProduct } from "@/db/schema";
import { Link } from "@/i18n/intent-link";
import {
  classifySectionTone,
  type ReleaseSection,
  type SectionTone,
} from "@/lib/changelog-parser";
import { cn } from "@/lib/utils";

export const changelogProseClasses = [
  "[&_h2]:mt-8",
  "[&_h2]:mb-3.5",
  "[&_h2]:text-[clamp(1.25rem,2.2vw,1.6rem)]",
  "[&_h2]:font-semibold",
  "[&_h2]:tracking-[-0.025em]",
  "[&_h2]:leading-[1.2]",
  "[&_h2]:text-[#1d1d1f]",
  "dark:[&_h2]:text-[#f5f5f7]",
  "[&_h3]:mt-6",
  "[&_h3]:mb-2.5",
  "[&_h3]:text-[1.02rem]",
  "[&_h3]:font-semibold",
  "[&_h3]:tracking-[-0.012em]",
  "[&_h3]:text-[#1d1d1f]",
  "dark:[&_h3]:text-[#f5f5f7]",
  "[&_p]:my-3",
  "[&_p]:text-[15px]",
  "[&_p]:leading-[1.68]",
  "[&_p]:text-[#3a3a3c]",
  "dark:[&_p]:text-[#d1d1d6]",
  "[&_a]:text-[#0071e3]",
  "dark:[&_a]:text-[#2997ff]",
  "[&_a]:underline",
  "[&_a]:underline-offset-4",
  "[&_a]:decoration-[#0071e3]/35",
  "dark:[&_a]:decoration-[#2997ff]/35",
  "hover:[&_a]:decoration-[#0071e3]",
  "dark:hover:[&_a]:decoration-[#2997ff]",
  "[&_strong]:text-[#1d1d1f]",
  "dark:[&_strong]:text-[#f5f5f7]",
  "[&_strong]:font-semibold",
  "[&_em]:italic",
  "[&_ul]:my-3.5",
  "[&_ul]:list-disc",
  "[&_ul]:ps-5",
  "[&_ul]:space-y-1.5",
  "[&_ul]:text-[#3a3a3c]",
  "dark:[&_ul]:text-[#d1d1d6]",
  "[&_ol]:my-3.5",
  "[&_ol]:list-decimal",
  "[&_ol]:ps-5",
  "[&_ol]:space-y-1.5",
  "[&_ol]:text-[#3a3a3c]",
  "dark:[&_ol]:text-[#d1d1d6]",
  "[&_li]:leading-[1.62]",
  "[&_li]:text-[15px]",
  "marker:[&_li]:text-[#86868b]",
  "[&_blockquote]:border-s-2",
  "[&_blockquote]:border-[#0071e3]/45",
  "dark:[&_blockquote]:border-[#2997ff]/45",
  "[&_blockquote]:ps-4",
  "[&_blockquote]:my-4",
  "[&_blockquote]:text-[#6e6e73]",
  "dark:[&_blockquote]:text-[#a1a1a6]",
  "[&_blockquote]:italic",
  "[&_code]:bg-[var(--bento-tile-muted)]",
  "[&_code]:border",
  "[&_code]:border-[var(--bento-border)]",
  "[&_code]:rounded-[7px]",
  "[&_code]:px-1.5",
  "[&_code]:py-0.5",
  "[&_code]:font-mono",
  "[&_code]:text-[12.5px]",
  "[&_code]:text-[#1d1d1f]",
  "dark:[&_code]:text-[#f5f5f7]",
  "[&_pre]:border",
  "[&_pre]:border-[var(--bento-border)]",
  "[&_pre]:bg-[var(--bento-tile-muted)]",
  "[&_pre]:rounded-[16px]",
  "[&_pre]:p-4",
  "[&_pre]:my-4",
  "[&_pre]:overflow-x-auto",
  "[&_pre]:text-[13px]",
  "[&_pre]:leading-[1.6]",
  "[&_pre>code]:border-0",
  "[&_pre>code]:bg-transparent",
  "[&_pre>code]:p-0",
  "[&_hr]:my-6",
  "[&_hr]:border-[var(--bento-border)]",
].join(" ");

const TONE_BADGE_LIGHT: Record<SectionTone, string> = {
  breaking:
    "border-rose-500/25 bg-rose-500/[0.08] text-rose-700 dark:border-rose-400/30 dark:bg-rose-400/[0.12] dark:text-rose-300",
  feature:
    "border-emerald-500/25 bg-emerald-500/[0.08] text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/[0.12] dark:text-emerald-300",
  fix: "border-[#0071e3]/25 bg-[#0071e3]/[0.08] text-[#0071e3] dark:border-[#2997ff]/30 dark:bg-[#2997ff]/[0.12] dark:text-[#2997ff]",
  neutral:
    "border-[var(--bento-border)] bg-[var(--bento-tile-muted)] text-[#6e6e73] dark:text-[#a1a1a6]",
};

const TONE_BADGE_DARK: Record<SectionTone, string> = {
  breaking: "border-rose-400/30 bg-rose-400/[0.14] text-rose-300",
  feature: "border-emerald-400/30 bg-emerald-400/[0.14] text-emerald-300",
  fix: "border-[#2997ff]/35 bg-[#2997ff]/[0.14] text-[#7cc0ff]",
  neutral: "border-white/[0.14] bg-white/[0.07] text-white/75",
};

const TONE_DOT: Record<SectionTone, string> = {
  breaking: "bg-rose-500 dark:bg-rose-400",
  feature: "bg-emerald-500 dark:bg-emerald-400",
  fix: "bg-[#0071e3] dark:bg-[#2997ff]",
  neutral: "bg-[#86868b]",
};

export function SectionBadge({
  title,
  count,
  surface = "light",
}: {
  title: string;
  count?: number;
  surface?: "light" | "dark";
}) {
  const tone = classifySectionTone(title);
  const badgeClasses =
    surface === "dark" ? TONE_BADGE_DARK[tone] : TONE_BADGE_LIGHT[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-medium tracking-[0.03em]",
        badgeClasses,
      )}
    >
      <span
        aria-hidden
        className={cn("inline-block size-1.5 rounded-full", TONE_DOT[tone])}
      />
      <span>{title}</span>
      {typeof count === "number" && count > 0 && (
        <span className="opacity-70">·{count}</span>
      )}
    </span>
  );
}

export function SectionSummaryRow({
  sections,
  surface = "light",
  className,
}: {
  sections: ReleaseSection[];
  surface?: "light" | "dark";
  className?: string;
}) {
  if (sections.length === 0) return null;
  return (
    <div className={cn("mt-4 flex flex-wrap gap-2", className)}>
      {sections.map((section, i) => (
        <SectionBadge
          key={`${section.title}-${i}`}
          title={section.title}
          count={section.itemCount}
          surface={surface}
        />
      ))}
    </div>
  );
}

const PLATFORM_ICON: Record<string, typeof Apple> = {
  "darwin-aarch64": Apple,
  "darwin-x86_64": Apple,
  "windows-x86_64": Monitor,
  "linux-x86_64": Terminal,
  "android-arm64-v8a": Smartphone,
  "android-armeabi-v7a": Smartphone,
  "android-x86_64": Smartphone,
  "android-universal": Smartphone,
  "ios-appstore": Apple,
};

export function ChangelogProductTabs({
  active,
  desktopLabel,
  androidLabel,
  iosLabel,
}: {
  active: ReleaseProduct;
  desktopLabel: string;
  androidLabel: string;
  iosLabel: string;
}) {
  const tabs: Array<{
    product: ReleaseProduct;
    href: "/changelog" | "/changelog/android" | "/changelog/ios";
    label: string;
    icon: typeof Monitor;
  }> = [
    {
      product: "desktop",
      href: "/changelog",
      label: desktopLabel,
      icon: Monitor,
    },
    {
      product: "android",
      href: "/changelog/android",
      label: androidLabel,
      icon: Smartphone,
    },
    {
      product: "ios",
      href: "/changelog/ios",
      label: iosLabel,
      icon: Apple,
    },
  ];
  return (
    <nav
      aria-label="Product"
      className="inline-flex items-center gap-1 rounded-full border border-white/[0.14] bg-white/[0.06] p-1 backdrop-blur-md"
    >
      {tabs.map(({ product, href, label, icon: Icon }) => {
        const isActive = active === product;
        return (
          <Link
            key={product}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors",
              isActive
                ? "bg-white text-[#07070a] shadow-sm"
                : "text-white/75 hover:bg-white/[0.08] hover:text-white",
            )}
          >
            <Icon aria-hidden className="size-3.5" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export type DownloadEntry = { key: string; url: string };

export function DownloadButtons({
  entries,
  label,
  variant = "default",
}: {
  entries: DownloadEntry[];
  label: string;
  variant?: "default" | "hero";
}) {
  if (entries.length === 0) return null;

  if (variant === "hero") {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="me-1 font-mono text-[11px] font-medium tracking-[0.06em] text-white/50 uppercase">
          {label}
        </span>
        {entries.map((entry) => {
          const Icon = PLATFORM_ICON[entry.key] ?? Download;
          return (
            <a
              key={entry.key}
              href={entry.url}
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.06] px-3.5 py-1.5 text-[12.5px] font-medium text-white/90 backdrop-blur-md transition-all hover:border-[#2997ff]/50 hover:bg-white/[0.12] hover:text-white"
              rel="noopener noreferrer"
            >
              <Icon aria-hidden className="size-3.5 text-white/70" />
              <span>{platformLabel(entry.key)}</span>
            </a>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2.5">
      <p className="font-mono text-[11px] font-medium tracking-[0.06em] text-[#86868b] uppercase">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">
        {entries.map((entry) => {
          const Icon = PLATFORM_ICON[entry.key] ?? Download;
          return (
            <a
              key={entry.key}
              href={entry.url}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--bento-border)] bg-[var(--bento-tile-muted)] px-3.5 py-1.5 text-[12.5px] font-medium text-[#1d1d1f] transition-all hover:border-[#0071e3]/40 hover:bg-[var(--bento-tile)] hover:text-[#0071e3] dark:text-[#f5f5f7] dark:hover:border-[#2997ff]/45 dark:hover:text-[#2997ff]"
              rel="noopener noreferrer"
            >
              <Icon aria-hidden className="size-3.5 opacity-75" />
              <span>{platformLabel(entry.key)}</span>
            </a>
          );
        })}
      </div>
    </div>
  );
}
