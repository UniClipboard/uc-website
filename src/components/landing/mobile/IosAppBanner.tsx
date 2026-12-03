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
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 mx-auto max-w-[460px]"
    >
      <div
        className="border-border bg-card/95 flex flex-col gap-2 rounded-[16px] border p-3 backdrop-blur-md"
        style={{
          boxShadow:
            "0 16px 40px -12px rgba(0, 0, 0, 0.28), 0 0 0 1px var(--hair2)",
        }}
      >
        <div className="flex items-center gap-3">
          <Image
            src="/favicon/apple-touch-icon.png"
            alt=""
            width={40}
            height={40}
            className="border-border size-10 shrink-0 rounded-[10px] border"
          />

          <div className="min-w-0 flex-1">
            <p className="text-foreground truncate text-[14px] leading-tight font-semibold">
              {labels.title}
            </p>
            <p className="text-muted-foreground mt-0.5 truncate text-[12px] leading-tight">
              {labels.subtitle}
            </p>
          </div>

          <a
            href={appStoreUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-foreground text-background inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-2 text-[12.5px] font-semibold transition-opacity hover:opacity-90"
          >
            <span>{labels.cta}</span>
            <ArrowUpRight size={13} strokeWidth={2.2} />
          </a>

          <button
            type="button"
            onClick={onDismiss}
            aria-label={labels.dismiss}
            className="text-muted-foreground hover:text-foreground hover:bg-foreground/5 inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors"
          >
            <X size={15} />
          </button>
        </div>

        <div
          className="text-muted-foreground flex items-center justify-between gap-2 pt-2 text-[11.5px]"
          style={{ borderTop: "1px solid var(--hair2)" }}
        >
          <span>{labels.fallbackPrefix}</span>
          <a
            href={testFlightUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground inline-flex shrink-0 items-center gap-1 font-medium underline decoration-[var(--muted2)] underline-offset-4 transition-colors hover:decoration-current"
          >
            <span>{labels.fallbackCta}</span>
            <ArrowUpRight size={11} />
          </a>
        </div>
      </div>
    </aside>
  );
}
