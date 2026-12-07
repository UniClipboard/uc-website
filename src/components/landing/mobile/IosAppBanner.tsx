"use client";

import { ArrowUpRight, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

const DISMISS_STORAGE_KEY = "uc:ios-app-banner-dismissed:v1";

export type IosAppBannerLabels = {
  title: string;
  subtitle: string;
  cta: string;
  fallbackPrefix: string;
  fallbackCta: string;
  dismiss: string;
};

type Props = {
  appStoreUrl: string;
  testFlightUrl: string;
  labels: IosAppBannerLabels;
};

function isIosDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = (navigator.userAgent || "").toLowerCase();
  const plat = (navigator.platform || "").toLowerCase();
  const isIPadOS = plat === "macintel" && (navigator.maxTouchPoints ?? 0) > 1;
  return (
    /iphone|ipad|ipod/.test(ua) || /iphone|ipad|ipod/.test(plat) || isIPadOS
  );
}

export function IosAppBanner({ appStoreUrl, testFlightUrl, labels }: Props) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isIosDevice()) return;
    try {
      if (window.sessionStorage.getItem(DISMISS_STORAGE_KEY) === "1") return;
    } catch {
      // ignore storage errors in private mode
    }
    setVisible(true);
  }, []);

  if (!visible) return null;

  const onDismiss = () => {
    setVisible(false);
    try {
      window.sessionStorage.setItem(DISMISS_STORAGE_KEY, "1");
    } catch {
      // ignore storage errors in private mode
    }
  };

  return (
    <aside
      aria-label={labels.title}
      className="apple-surface fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 mx-auto max-w-[460px]"
    >
      <div className="flex flex-col gap-2.5 rounded-[22px] border border-black/[0.09] bg-white/90 p-3.5 shadow-[0_18px_48px_-12px_rgba(0,0,0,0.22)] backdrop-blur-2xl dark:border-white/[0.14] dark:bg-[#141417]/92 dark:shadow-[0_22px_54px_-12px_rgba(0,0,0,0.75)]">
        <div className="flex items-center gap-2.5">
          <Image
            src="/favicon/apple-touch-icon.png"
            alt=""
            width={40}
            height={40}
            className="size-10 shrink-0 rounded-[11px] border border-black/[0.08] dark:border-white/[0.12]"
          />

          <div className="min-w-0 flex-1">
            <p className="truncate text-[14.5px] leading-snug font-semibold tracking-[-0.01em] text-[#1d1d1f] dark:text-[#f5f5f7]">
              {labels.title}
            </p>
            <p className="mt-0.5 truncate text-[12.5px] leading-snug text-[#6e6e73] dark:text-[#a1a1a6]">
              {labels.subtitle}
            </p>
          </div>

          <a
            href={appStoreUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#0071e3] px-3.5 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#0077ed]"
          >
            <span>{labels.cta}</span>
            <ArrowUpRight size={14} strokeWidth={2} />
          </a>

          <button
            type="button"
            onClick={onDismiss}
            aria-label={labels.dismiss}
            className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-black/[0.05] text-[#6e6e73] transition-colors hover:bg-black/[0.1] hover:text-[#1d1d1f] dark:bg-white/[0.08] dark:text-[#a1a1a6] dark:hover:bg-white/[0.14] dark:hover:text-white"
          >
            <X size={14} />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-black/[0.06] pt-2.5 text-[12.5px] text-[#6e6e73] dark:border-white/[0.09] dark:text-[#a1a1a6]">
          <span>{labels.fallbackPrefix}</span>
          <a
            href={testFlightUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 font-medium text-[#0071e3] transition-opacity hover:opacity-80 dark:text-[#2997ff]"
          >
            <span>{labels.fallbackCta}</span>
            <ArrowUpRight size={12} />
          </a>
        </div>
      </div>
    </aside>
  );
}
