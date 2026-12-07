"use client";

import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";

import { CopyableCommand } from "@/components/download/CopyableCommand";
import {
  IosTestFlightCta,
  type IosTestFlightLabels,
} from "@/components/landing/IosTestFlightCta";
import { PlatformGlyph as Glyph } from "@/components/landing/PlatformGlyphs";

export type PlatformBlockItem = {
  arch: string;
  ext: string;
  url: string;
  minOS?: string;
  hint?: string;
  recommended?: boolean;
  external?: boolean;
};

export type PlatformBlock = {
  os: "mac" | "win" | "linux" | "ios" | "android" | "cli";
  label: string;
  description: string;
  items: PlatformBlockItem[];
  betaLabel?: string;
  installCommand?: string;
  installLabel?: string;
  cliExamplesLabel?: string;
  cliExamples?: string[];
  scriptSourceLabel?: string;
  scriptSourceUrl?: string;
  // Overrides the panel-wide `version`/`fallbackUrl` footer for platforms that
  // ship on their own release cadence. Null means their version is unavailable.
  footerVersion?: string | null;
  footerReleaseUrl?: string;
};

export type PlatformBlocksLabels = {
  detected: string;
  downloadAction: string;
  noDownloads: string;
  // Shown instead of `noDownloads` when the release itself could not be read.
  downloadsUnavailable: string;
  copy: string;
  copied: string;
  fallback: string;
  versionPrefix: string;
};

export type PlatformBlocksProps = {
  blocks: PlatformBlock[];
  labels: PlatformBlocksLabels;
  // null when the release feed could not be read; the panel then shows no
  // version and points at `fallbackUrl` instead of claiming there is no release.
  version: string | null;
  fallbackUrl: string;
  iosTestFlight?: {
    labels: IosTestFlightLabels;
    appStoreUrl: string;
    testFlightUrl: string;
  };
};

function detectOS(): PlatformBlock["os"] | null {
  if (typeof navigator === "undefined") return null;
  const ua = (navigator.userAgent || "").toLowerCase();
  const plat = (navigator.platform || "").toLowerCase();
  const isIPadOS = plat === "macintel" && (navigator.maxTouchPoints ?? 0) > 1;
  if (/iphone|ipad|ipod/.test(ua) || /iphone|ipad|ipod/.test(plat) || isIPadOS)
    return "ios";
  if (/android/.test(ua)) return "android";
  if (/win/.test(plat) || /windows/.test(ua)) return "win";
  if (/linux/.test(plat) || /linux/.test(ua)) return "linux";
  if (/mac/.test(plat) || /mac os/.test(ua)) return "mac";
  return null;
}

const MOBILE_PLATFORMS: PlatformBlock["os"][] = ["ios", "android"];

export function PlatformBlocks({
  blocks,
  labels,
  version,
  fallbackUrl,
  iosTestFlight,
}: PlatformBlocksProps) {
  const [detected, setDetected] = useState<PlatformBlock["os"] | null>(null);

  useEffect(() => {
    setDetected(detectOS());
  }, []);

  if (blocks.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
      {blocks.map((block) => {
        const isDetected = detected === block.os;
        const isFullWidth = block.os === "linux" || block.os === "cli";
        const isMobilePlatform = MOBILE_PLATFORMS.includes(block.os);

        return (
          <PlatformCard
            key={block.os}
            block={block}
            labels={labels}
            isDetected={isDetected}
            version={version}
            fallbackUrl={fallbackUrl}
            iosTestFlight={iosTestFlight}
            className={[
              isFullWidth ? "md:col-span-2" : "",
              isMobilePlatform ? "order-first md:order-none" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          />
        );
      })}
    </div>
  );
}

function PlatformCard({
  block,
  labels,
  isDetected,
  version,
  fallbackUrl,
  iosTestFlight,
  className = "",
}: {
  block: PlatformBlock;
  labels: PlatformBlocksLabels;
  isDetected: boolean;
  version: string | null;
  fallbackUrl: string;
  iosTestFlight?: PlatformBlocksProps["iosTestFlight"];
  className?: string;
}) {
  const footerVersion =
    block.footerVersion === undefined ? version : block.footerVersion;
  const footerReleaseUrl = block.footerReleaseUrl ?? fallbackUrl;
  const isCli = block.os === "cli";
  const releaseUnavailable =
    block.os !== "ios" &&
    block.os !== "cli" &&
    !block.installCommand &&
    block.items.length === 0 &&
    !footerVersion;

  if (isCli) {
    return (
      <article
        id="platform-cli"
        data-platform="cli"
        className={`bento-tile-dark relative flex h-full scroll-mt-24 flex-col overflow-hidden p-6 md:p-8 ${className}`}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -top-16 -left-16 size-56 rounded-full bg-[#2997ff]/15 blur-3xl"
        />
        <header className="relative mb-6 flex items-start gap-3.5">
          <span className="mt-0.5 inline-flex size-11 shrink-0 items-center justify-center rounded-[14px] border border-white/[0.14] bg-white text-[#050507] shadow-[0_8px_20px_-6px_rgba(41,151,255,0.4)]">
            <Glyph os="cli" size={20} />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-[20px] leading-[1.2] font-semibold tracking-[-0.025em] text-[#f5f5f7] md:text-[22px]">
                {block.label}
              </h3>
              <span className="inline-flex items-center rounded-full border border-[#2997ff]/35 bg-[#2997ff]/15 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold tracking-[0.05em] text-[#2997ff]">
                npm
              </span>
              <span className="inline-flex items-center rounded-full border border-white/[0.12] bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10.5px] text-white/70">
                macOS · Windows · Linux
              </span>
            </div>
            <p className="mt-1.5 max-w-[680px] text-[14px] leading-[1.55] text-white/65">
              {block.description}
            </p>
          </div>
        </header>

        <div className="relative grid flex-1 grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="flex flex-col gap-2.5 lg:col-span-7">
            {block.installLabel && (
              <span className="font-mono text-[11px] tracking-[0.06em] text-white/50 uppercase">
                {block.installLabel}
              </span>
            )}
            {block.installCommand && (
              <CopyableCommand
                command={block.installCommand}
                copyLabel={labels.copy}
                copiedLabel={labels.copied}
                layout="nowrap"
                prompt
                dark
              />
            )}
          </div>

          {block.cliExamples && block.cliExamples.length > 0 && (
            <div className="flex flex-col gap-2.5 lg:col-span-5">
              {block.cliExamplesLabel && (
                <span className="font-mono text-[11px] tracking-[0.06em] text-white/50 uppercase">
                  {block.cliExamplesLabel}
                </span>
              )}
              <div className="flex flex-col gap-2">
                {block.cliExamples.map((cmd) => (
                  <CopyableCommand
                    key={cmd}
                    command={cmd}
                    copyLabel={labels.copy}
                    copiedLabel={labels.copied}
                    layout="nowrap"
                    prompt
                    dark
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <footer className="relative mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.1] pt-4">
          <span className="font-mono text-[11.5px] tracking-[0.03em] text-white/50">
            @uniclipboard/cli
          </span>
          {block.scriptSourceUrl && block.scriptSourceLabel && (
            <a
              href={block.scriptSourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[11.5px] tracking-[0.03em] text-white/70 transition-colors hover:text-[#2997ff]"
            >
              <span>{block.scriptSourceLabel}</span>
              <ArrowUpRight size={12} />
            </a>
          )}
        </footer>
      </article>
    );
  }

  return (
    <article
      id={`platform-${block.os}`}
      data-platform={block.os}
      data-detected={isDetected ? "true" : undefined}
      className={`flex h-full scroll-mt-24 flex-col p-6 md:p-8 ${
        isDetected ? "bento-tile-accent" : "bento-tile"
      } ${className}`}
    >
      {/* Card Header */}
      <header className="mb-6 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <span
            className={`mt-0.5 inline-flex size-11 shrink-0 items-center justify-center rounded-[14px] border transition-colors ${
              isDetected
                ? "border-[#0071e3]/25 bg-[#0071e3] text-white shadow-[0_8px_20px_-6px_rgba(0,113,227,0.45)] dark:border-[#2997ff]/30 dark:bg-[#2997ff] dark:text-[#050507]"
                : "border-[var(--bento-border)] bg-[var(--bento-tile-muted)] text-[#1d1d1f] dark:text-[#f5f5f7]"
            }`}
          >
            <Glyph os={block.os} size={20} />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-[20px] leading-[1.2] font-semibold tracking-[-0.025em] text-[#1d1d1f] md:text-[22px] dark:text-[#f5f5f7]">
                {block.label}
              </h3>
              {block.betaLabel && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-black/[0.03] px-2.5 py-0.5 font-mono text-[10.5px] tracking-[0.06em] text-[#6e6e73] uppercase dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-[#a1a1a6]">
                  <span
                    aria-hidden
                    className="inline-block size-1.5 rounded-full"
                    style={{
                      background: block.os === "ios" ? "#34c759" : "#f59e0b",
                    }}
                  />
                  {block.betaLabel}
                </span>
              )}
              {isDetected && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0071e3]/25 bg-[#0071e3]/10 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold tracking-[0.05em] text-[#0071e3] uppercase dark:border-[#2997ff]/30 dark:bg-[#2997ff]/15 dark:text-[#2997ff]">
                  <span
                    aria-hidden
                    className="inline-block size-1.5 rounded-full bg-emerald-500"
                    style={{
                      boxShadow: "0 0 0 2px rgba(16, 185, 129, 0.25)",
                    }}
                  />
                  {labels.detected}
                </span>
              )}
            </div>
            <p className="mt-1.5 text-[14px] leading-[1.55] text-[#6e6e73] dark:text-[#a1a1a6]">
              {block.description}
            </p>
          </div>
        </div>
      </header>

      {/* Card Body */}
      <div className="flex-1">
        {block.os === "ios" && iosTestFlight ? (
          <IosTestFlightCta
            labels={iosTestFlight.labels}
            appStoreUrl={iosTestFlight.appStoreUrl}
            testFlightUrl={iosTestFlight.testFlightUrl}
          />
        ) : block.os === "linux" && block.installCommand ? (
          <LinuxBody block={block} labels={labels} />
        ) : releaseUnavailable ? (
          <div className="flex flex-col items-center gap-3 rounded-[18px] border border-dashed border-black/[0.12] bg-black/[0.02] px-5 py-7 text-center text-[13.5px] text-[#6e6e73] dark:border-white/[0.14] dark:bg-white/[0.02] dark:text-[#a1a1a6]">
            <p>{labels.downloadsUnavailable}</p>
            <a
              href={footerReleaseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.1] bg-white px-4 py-2 text-[13px] font-medium text-[#1d1d1f] transition-colors hover:bg-black/[0.04] dark:border-white/[0.14] dark:bg-white/[0.08] dark:text-[#f5f5f7] dark:hover:bg-white/[0.14]"
            >
              {labels.fallback}
              <ArrowUpRight size={14} />
            </a>
          </div>
        ) : block.items.length === 0 ? (
          <p className="rounded-[18px] border border-dashed border-black/[0.12] bg-black/[0.02] px-5 py-7 text-center text-[13.5px] text-[#6e6e73] dark:border-white/[0.14] dark:bg-white/[0.02] dark:text-[#a1a1a6]">
            {labels.noDownloads}
          </p>
        ) : block.os === "linux" ? (
          <LinuxPackagesMatrix items={block.items} />
        ) : (
          <ul className="flex flex-col gap-2.5">
            {block.items.map((it, i) => (
              <ItemRow key={`${it.arch}-${i}`} item={it} />
            ))}
          </ul>
        )}
      </div>

      {/* Card Footer */}
      {!releaseUnavailable && (
        <footer className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--bento-border)] pt-4">
          {footerVersion ? (
            <span className="font-mono text-[11.5px] tracking-[0.03em] text-[#86868b] dark:text-[#6e6e73]">
              {labels.versionPrefix} <bdi dir="ltr">v{footerVersion}</bdi>
            </span>
          ) : (
            <span />
          )}
          <a
            href={footerReleaseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-[11.5px] tracking-[0.03em] text-[#6e6e73] transition-colors hover:text-[#0071e3] dark:text-[#a1a1a6] dark:hover:text-[#2997ff]"
          >
            <span>{labels.fallback}</span>
            <ArrowUpRight size={12} />
          </a>
        </footer>
      )}
    </article>
  );
}

const LINUX_PACKAGE_FORMATS = [
  { ext: ".deb", distributions: "Debian / Ubuntu" },
  { ext: ".rpm", distributions: "Fedora / RHEL" },
  { ext: ".pkg.tar.zst", distributions: "Arch Linux" },
  { ext: ".AppImage", distributions: "Universal" },
];

function LinuxPackagesMatrix({ items }: { items: PlatformBlockItem[] }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {LINUX_PACKAGE_FORMATS.map(({ ext, distributions }) => {
        const packages = items.filter((item) => item.ext === ext);
        if (packages.length === 0) return null;

        return (
          <div
            key={ext}
            className="flex flex-col justify-between gap-4 rounded-[18px] border border-[var(--bento-border)] bg-[var(--bento-tile-muted)]/75 p-4 transition-colors hover:border-[var(--bento-border-hover)]"
          >
            <div>
              <h4 className="font-mono text-[15px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                <bdi dir="ltr">{ext}</bdi>
              </h4>
              {distributions && (
                <p className="mt-1 text-[12.5px] text-[#6e6e73] dark:text-[#a1a1a6]">
                  <bdi dir="ltr">{distributions}</bdi>
                </p>
              )}
            </div>
            <ul className="flex flex-wrap gap-2">
              {packages.map((item) => (
                <li key={item.url}>
                  <a
                    href={item.url}
                    aria-label={`${ext} ${item.arch}`}
                    className="group inline-flex min-h-9 items-center gap-1.5 rounded-full border border-black/[0.09] bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-[#1d1d1f] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all hover:border-[#0071e3]/40 hover:bg-[#0071e3] hover:text-white dark:border-white/[0.12] dark:bg-white/[0.07] dark:text-[#f5f5f7] dark:hover:border-[#2997ff]/50 dark:hover:bg-[#2997ff] dark:hover:text-[#050507]"
                  >
                    <bdi dir="ltr">{item.arch}</bdi>
                    <ArrowDown aria-hidden size={13} strokeWidth={2} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

function LinuxBody({
  block,
  labels,
}: {
  block: PlatformBlock;
  labels: PlatformBlocksLabels;
}) {
  return (
    <div className="flex flex-col gap-3.5">
      {block.installCommand && (
        <CopyableCommand
          command={block.installCommand}
          copyLabel={labels.copy}
          copiedLabel={labels.copied}
          layout="nowrap"
          prompt
        />
      )}

      {block.scriptSourceUrl && block.scriptSourceLabel && (
        <div className="font-mono text-[11.5px] tracking-[0.03em] text-[#6e6e73] dark:text-[#a1a1a6]">
          <a
            href={block.scriptSourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 transition-colors hover:text-[#0071e3] dark:hover:text-[#2997ff]"
          >
            <span>{block.scriptSourceLabel}</span>
            <ArrowUpRight size={12} />
          </a>
        </div>
      )}
    </div>
  );
}

function ItemRow({ item }: { item: PlatformBlockItem }) {
  const isExternal = item.external ?? false;

  return (
    <li>
      <a
        href={item.url}
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noopener noreferrer" : undefined}
        className={`group flex items-center gap-3.5 rounded-[16px] border px-4 py-3.5 transition-all ${
          item.recommended
            ? "border-[#0071e3]/25 bg-[#0071e3]/[0.05] hover:border-[#0071e3]/45 hover:bg-[#0071e3]/[0.09] dark:border-[#2997ff]/30 dark:bg-[#2997ff]/[0.08] dark:hover:border-[#2997ff]/50 dark:hover:bg-[#2997ff]/[0.13]"
            : "border-[var(--bento-border)] bg-[var(--bento-tile-muted)]/70 hover:border-[var(--bento-border-hover)] hover:bg-[var(--bento-tile-muted)]"
        }`}
        style={{ textDecoration: "none" }}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-[15px] leading-[1.35] font-semibold tracking-[-0.01em] text-[#1d1d1f] dark:text-[#f5f5f7]">
              {item.arch}
            </span>
            {item.ext && (
              <span className="shrink-0 rounded-md border border-black/[0.08] bg-white/80 px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#6e6e73] dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-[#a1a1a6]">
                <bdi dir="ltr">{item.ext}</bdi>
              </span>
            )}
          </div>
          {(item.hint || item.minOS) && (
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12.5px] leading-[1.45] text-[#6e6e73] dark:text-[#a1a1a6]">
              {item.hint && <span>{item.hint}</span>}
              {!item.hint && item.minOS && <span>{item.minOS}</span>}
            </div>
          )}
        </div>
        <span
          aria-hidden
          className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full border transition-all ${
            item.recommended
              ? "border-transparent bg-[#0071e3] text-white shadow-[0_4px_12px_rgba(0,113,227,0.35)] group-hover:scale-105 group-hover:bg-[#0077ed] dark:bg-[#2997ff] dark:text-[#050507]"
              : "border-black/[0.08] bg-white text-[#1d1d1f] group-hover:border-[#0071e3] group-hover:bg-[#0071e3] group-hover:text-white dark:border-white/[0.12] dark:bg-white/[0.08] dark:text-[#f5f5f7] dark:group-hover:border-[#2997ff] dark:group-hover:bg-[#2997ff] dark:group-hover:text-[#050507]"
          }`}
        >
          {isExternal ? (
            <ArrowUpRight size={15} strokeWidth={2} />
          ) : (
            <ArrowDown size={15} strokeWidth={2} />
          )}
        </span>
      </a>
    </li>
  );
}
