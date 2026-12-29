"use client";

import {
  ArrowUpRight,
  ChevronDown,
  Download,
  Github,
  Laptop,
  Link2,
  Package,
  PackageOpen,
  ShieldCheck,
  Smartphone,
  Tv,
} from "lucide-react";
import { type KeyboardEvent, useEffect, useState } from "react";

import { PlatformGlyph } from "@/components/landing/PlatformGlyphs";
import { detectPlatform, type DownloadPlatform } from "@/lib/detect-platform";
import { installCommands } from "@/lib/install-commands";

import { CopyableCommand } from "./CopyableCommand";
import styles from "./Download.module.css";

type Platform = DownloadPlatform | "cli";
type Messages = (typeof import("../../../messages/en.json"))["downloadPage"];
type Labels = Pick<Messages, "installer" | "direct" | "hero" | "pkg">;

export type PlatformBlockItem = {
  arch: string;
  ext: string;
  url: string;
  hint?: string;
  recommended?: boolean;
};

export type PlatformBlock = {
  os: Platform;
  label: string;
  title: string;
  description: string;
  version?: string | null;
  releaseUrl?: string;
  downloadLabel?: string;
  otherLabel?: string;
  items: PlatformBlockItem[];
};

type Props = {
  blocks: PlatformBlock[];
  labels: Labels;
  appStoreUrl: string;
  testFlightUrl: string;
};

function platformFromHash(blocks: PlatformBlock[]) {
  return blocks.find(({ os }) => window.location.hash === `#platform-${os}`)
    ?.os;
}

export function PlatformBlocks({
  blocks,
  labels,
  appStoreUrl,
  testFlightUrl,
}: Props) {
  const [selection, setSelection] = useState<Platform>();
  const [interacted, setInteracted] = useState(false);
  const [detected, setDetected] = useState<DownloadPlatform | null>(null);
  const active =
    selection ??
    (blocks.some(({ os }) => os === "win") ? "win" : blocks[0]?.os);

  useEffect(() => {
    const system = detectPlatform();
    setDetected(system);
    const sync = () => {
      const target = platformFromHash(blocks);
      const match = blocks.find(({ os }) => os === system);
      setSelection(target ?? match?.os ?? blocks[0]?.os);
    };
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, [blocks]);

  useEffect(() => {
    if (!selection || selection !== platformFromHash(blocks)) return;
    // App Router can try to scroll to the fragment before the panel is visible.
    // Recover only when its heading is off screen, e.g. from Quick Start.
    const panel = document.getElementById(`platform-${selection}`);
    if (!panel) return;
    const top = panel.getBoundingClientRect().top;
    if (top < 0 || top >= window.innerHeight) {
      panel.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [blocks, selection]);

  function select(os: Platform) {
    if (
      active !== os &&
      !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      // Use the current marker's *visual* position so rapid clicks stay continuous.
      const marker = (id: Platform) =>
        document
          .getElementById(`platform-tab-${id}`)
          ?.querySelector<HTMLElement>("[data-marker]");
      const from = marker(active)?.getBoundingClientRect();
      const next = marker(os);
      if (next && from?.width) {
        next.getAnimations().forEach((animation) => animation.cancel());
        const to = next.getBoundingClientRect();
        next.animate(
          [
            {
              transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scaleX(${from.width / to.width})`,
            },
            { transform: "none" },
          ],
          { duration: 240, easing: "cubic-bezier(.22, 1, .36, 1)" },
        );
      }
    }
    if (active !== os) setInteracted(true);
    setSelection(os);
    const hash = `#platform-${os}`;
    if (window.location.hash !== hash) window.history.pushState(null, "", hash);
  }

  function onTabKey(event: KeyboardEvent<HTMLAnchorElement>, index: number) {
    const rtl = event.currentTarget.closest('[dir="rtl"]') !== null;
    const step = rtl ? -1 : 1;
    const next = {
      ArrowRight: index + step,
      ArrowLeft: index - step,
      Home: 0,
      End: blocks.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const os = blocks[(next + blocks.length) % blocks.length].os;
    select(os);
    document.getElementById(`platform-tab-${os}`)?.focus();
  }

  return (
    <div
      className={styles.switcher}
      data-ready={selection !== undefined || undefined}
      data-interacted={interacted || undefined}
    >
      <div
        role="tablist"
        aria-label={labels.installer.platform}
        className={styles.tabs}
      >
        {blocks.map(({ os, label }, index) => (
          <a
            key={os}
            role="tab"
            id={`platform-tab-${os}`}
            href={`#platform-${os}`}
            aria-controls={`platform-${os}`}
            aria-selected={active === os}
            tabIndex={active === os ? 0 : -1}
            onClick={(event) => {
              if (
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
              )
                return;
              event.preventDefault();
              select(os);
            }}
            onKeyDown={(event) => {
              if (event.key === " ") {
                event.preventDefault();
                select(os);
              } else onTabKey(event, index);
            }}
          >
            <PlatformGlyph os={os} size={20} />
            <bdi>{label}</bdi>
            <span aria-hidden data-marker="" className={styles.marker} />
          </a>
        ))}
      </div>
      {blocks.map((block) => (
        <section
          key={block.os}
          role="tabpanel"
          id={`platform-${block.os}`}
          aria-labelledby={`platform-tab-${block.os}`}
          className={styles.panel}
          data-platform={block.os}
          data-active={active === block.os || undefined}
          data-detected={detected === block.os || undefined}
        >
          {block.os === "ios" ? (
            <>
              <div className={styles.surface}>
                <div className={styles.column}>
                  <Heading block={block} />
                  <p>{block.description}</p>
                  <a
                    className={styles.primary}
                    href={appStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <PlatformGlyph os="ios" size={20} />
                    {labels.direct.iosTestFlight.appStoreCta}
                    <ArrowUpRight size={17} aria-hidden />
                  </a>
                </div>
                <div className={styles.column}>
                  <h2>{labels.direct.iosTestFlight.fallbackTitle}</h2>
                  <p>{labels.direct.iosTestFlight.joinHint}</p>
                  <a
                    className={styles.secondary}
                    href={testFlightUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {labels.direct.iosTestFlight.joinCta}
                    <ArrowUpRight size={17} aria-hidden />
                  </a>
                </div>
              </div>
              <details className={styles.row}>
                <summary>
                  <Link2 className={styles.rowIcon} aria-hidden />
                  <strong>{labels.direct.iosTestFlight.copy}</strong>
                  <span>{labels.direct.iosTestFlight.shareLabel}</span>
                  <ChevronDown size={19} aria-hidden />
                </summary>
                <div className={styles.downloads}>
                  <CopyableCommand
                    command={appStoreUrl}
                    copyLabel={labels.direct.iosTestFlight.copy}
                    copiedLabel={labels.direct.iosTestFlight.copied}
                    copyFailedLabel={labels.installer.copyFailed}
                  />
                </div>
              </details>
            </>
          ) : block.os === "cli" ? (
            <>
              <div className={styles.surface}>
                <Packages os="cli" labels={labels} />
                <div className={styles.column}>
                  <h2>{labels.installer.cliInit}</h2>
                  <p>{labels.installer.cliInitHint}</p>
                  <Command command="unic init" labels={labels} />
                </div>
              </div>
              <a
                className={styles.row}
                href="https://github.com/UniClipboard/UniClipboard/tree/main/app/service"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Github className={styles.rowIcon} aria-hidden />
                <strong>{labels.direct.cliSourceLabel}</strong>
                <ArrowUpRight size={19} aria-hidden />
              </a>
            </>
          ) : (
            <Installers block={block} labels={labels} />
          )}
        </section>
      ))}
    </div>
  );
}

function Heading({ block }: { block: PlatformBlock }) {
  return (
    <div className={styles.heading}>
      <h2>{block.title}</h2>
      {block.version && (
        <bdi dir="ltr" className={styles.version}>
          v{block.version}
        </bdi>
      )}
    </div>
  );
}

const distro: Record<string, string> = {
  ".deb": "Debian / Ubuntu",
  ".rpm": "Fedora / RHEL",
  ".pkg.tar.zst": "Arch Linux",
  ".AppImage": "AppImage",
};

function itemName(item: PlatformBlockItem) {
  const family = distro[item.ext];
  return family ? `${family} · ${item.arch}` : `${item.arch} · ${item.ext}`;
}

function Installers({
  block,
  labels,
}: {
  block: PlatformBlock;
  labels: Labels;
}) {
  const { os, items } = block;
  const [choice, setChoice] = useState<string>();
  const selected =
    items.find((i) => i.url === choice) ??
    items.find((i) => i.recommended) ??
    items[0];
  const { installer, direct, hero } = labels;
  const signature =
    os === "mac"
      ? hero.badgeSignedMac
      : os === "win" && selected?.ext === ".exe"
        ? hero.badgeSignedWin
        : null;
  const others = items.filter((i) => i !== selected);

  return (
    <>
      <div className={styles.surface}>
        <div className={styles.column}>
          <Heading block={block} />
          <p>{selected ? block.description : direct.downloadsUnavailable}</p>
          {selected ? (
            <>
              <div className={styles.actions}>
                <a
                  className={styles.primary}
                  href={selected.url}
                  aria-label={`${block.downloadLabel} · ${itemName(selected)}`}
                >
                  <Download size={20} aria-hidden />
                  {block.downloadLabel}
                </a>
                {items.length > 1 ? (
                  <label className={styles.select}>
                    <span className={styles.packageNames} aria-hidden>
                      {items.map((item) => (
                        <bdi
                          key={item.url}
                          dir="ltr"
                          data-selected={item === selected || undefined}
                        >
                          {itemName(item)}
                        </bdi>
                      ))}
                    </span>
                    <ChevronDown size={17} aria-hidden />
                    <select
                      aria-label={installer.selectPackage}
                      dir="ltr"
                      value={selected.url}
                      onChange={(event) => setChoice(event.target.value)}
                    >
                      {items.map((item) => (
                        <option key={item.url} value={item.url}>
                          {itemName(item)}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <span className={styles.single} dir="ltr">
                    {itemName(selected)}
                  </span>
                )}
              </div>
              <div aria-live="polite" className={styles.hint}>
                {os !== "android" && (
                  <div
                    className={styles.packageHint}
                    data-alternative={
                      os === "win"
                        ? signature
                          ? direct.winPortableHint
                          : hero.badgeSignedWin
                        : undefined
                    }
                  >
                    <span>
                      {signature && <ShieldCheck size={17} aria-hidden />}
                      {selected.hint ?? signature}
                    </span>
                  </div>
                )}
                {block.releaseUrl && (
                  <a
                    className={styles.source}
                    href={block.releaseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {installer.details}
                    <ArrowUpRight size={14} aria-hidden />
                  </a>
                )}
              </div>
            </>
          ) : (
            block.releaseUrl && (
              <a
                className={styles.secondary}
                target="_blank"
                rel="noopener noreferrer"
                href={block.releaseUrl}
              >
                {hero.openLatest}
                <ArrowUpRight size={17} aria-hidden />
              </a>
            )
          )}
        </div>
        {os === "android" ? (
          <div className={styles.column}>
            <h2>{installer.androidHint}</h2>
            <div
              className={styles.archList}
              role="group"
              aria-label={installer.androidHint}
            >
              {(
                [
                  ["arm64-v8a", direct.androidHintArm64, Smartphone],
                  ["armeabi-v7a", direct.androidHintArmV7, Tv],
                  ["x86_64", direct.androidHintX64, Laptop],
                  ["universal", direct.androidHintUniversal, Package],
                ] as const
              ).map(([arch, hint, Icon]) => {
                const item = items.find((entry) => entry.arch === arch);
                if (!item && (items.length || arch === "universal"))
                  return null;
                return (
                  <button
                    key={arch}
                    type="button"
                    disabled={!item}
                    aria-pressed={selected?.arch === arch}
                    onClick={() => setChoice(item?.url)}
                  >
                    <Icon size={18} aria-hidden />
                    <span>{hint}</span>
                    <bdi dir="ltr">{arch}</bdi>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          os !== "ios" && os !== "cli" && <Packages os={os} labels={labels} />
        )}
      </div>
      {others.length > 0 && (
        <details className={styles.row}>
          <summary>
            <PackageOpen className={styles.rowIcon} aria-hidden />
            <strong>{block.otherLabel}</strong>
            <span>
              {os === "android"
                ? installer.androidOther
                : os === "win" &&
                    others.some((i) => i.ext === ".zip") &&
                    others.some((i) => i.arch === "ARM64")
                  ? installer.windowsOther
                  : installer.otherHint}
            </span>
            <ChevronDown size={19} aria-hidden />
          </summary>
          <div className={styles.downloads}>
            {others.map((item) => (
              <a key={item.url} href={item.url}>
                <span>
                  <bdi dir="ltr">{itemName(item)}</bdi>
                  {os === "android" && (
                    <small className={styles.deviceHint}>{item.hint}</small>
                  )}
                  {distro[item.ext] && item.ext !== ".AppImage" && (
                    <small> {item.ext}</small>
                  )}
                </span>
                <Download size={17} aria-hidden />
              </a>
            ))}
          </div>
        </details>
      )}
    </>
  );
}

function Command({ command, labels }: { command: string; labels: Labels }) {
  return (
    <CopyableCommand
      key={command}
      command={command}
      copyLabel={labels.pkg.copy}
      copiedLabel={labels.pkg.copied}
      copyFailedLabel={labels.installer.copyFailed}
    />
  );
}

function Packages({
  os,
  labels,
}: {
  os: keyof typeof installCommands;
  labels: Labels;
}) {
  const managers = Object.entries(installCommands[os]);
  const [index, setIndex] = useState(0);
  const { installer } = labels;
  const title = os === "cli" ? installer.cliTitle : installer.packageTitle;
  return (
    <div className={styles.column}>
      <h2>{title}</h2>
      {managers.length === 1 ? (
        <div className={styles.managers}>
          <bdi>{managers[0][0]}</bdi>
        </div>
      ) : (
        <div role="group" aria-label={title} className={styles.managers}>
          {managers.map(([manager], i) => (
            <button
              key={manager}
              dir="ltr"
              type="button"
              aria-pressed={index === i}
              onClick={() => setIndex(i)}
            >
              {manager}
            </button>
          ))}
        </div>
      )}
      <div className={styles.commands}>
        {managers.map(([name, command], i) => (
          <div key={name} aria-hidden={index !== i}>
            <Command command={command} labels={labels} />
            <div className={styles.hint}>
              {name === "AUR" && <bdi>Arch Linux ·</bdi>}
              {name === "COPR" && <bdi>Fedora / RHEL ·</bdi>}
              {os === "cli"
                ? labels.direct.blockCliDescription
                : name === "Scoop"
                  ? installer.scoopNote
                  : os === "win"
                    ? installer.windowsNote
                    : installer.packageNote}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
