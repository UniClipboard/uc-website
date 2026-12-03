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
        className="border-border bg-card/95 flex flex-col gap-2.5 rounded-[18px] border p-3.5 backdrop-blur-md"
        style={{
          boxShadow:
            "0 16px 40px -12px rgba(0, 0, 0, 0.28), 0 0 0 1px var(--hair2)",
        }}
      >
        <div className="flex items-center gap-2.5">
          <Image
            src="/favicon/apple-touch-icon.png"
            alt=""
            width={40}
            height={40}
            className="border-border size-10 shrink-0 rounded-[10px] border"
          />

          <div className="min-w-0 flex-1">
            <p
              className="text-foreground truncate text-[14.5px] leading-snug font-semibold"
              style={{ letterSpacing: "-0.005em" }}
            >
              {labels.title}
            </p>
            <p className="text-muted-foreground mt-0.5 truncate text-[13px] leading-snug">
              {labels.subtitle}
            </p>
          </div>

          <a
            href={appStoreUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-foreground text-background hover:bg-foreground/90 inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium transition-colors"
          >
            <span>{labels.cta}</span>
            <ArrowUpRight size={14} strokeWidth={2} />
          </a>

          <button
            type="button"
            onClick={onDismiss}
            aria-label={labels.dismiss}
            className="text-muted-foreground hover:text-foreground hover:bg-bg2 inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors"
          >
            <X size={15} />
          </button>
        </div>

        <div
          className="text-muted-foreground flex items-center justify-between gap-2 pt-2.5 text-[13px]"
          style={{ borderTop: "1px solid var(--hair2)" }}
        >
          <span>{labels.fallbackPrefix}</span>
          <a
            href={testFlightUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground decoration-foreground/30 hover:decoration-foreground inline-flex shrink-0 items-center gap-1 font-medium underline underline-offset-4 transition-colors"
          >
            <span>{labels.fallbackCta}</span>
            <ArrowUpRight size={12} />
          </a>
        </div>
      </div>
    </aside>
  );
}
