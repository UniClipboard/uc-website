"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";

import { GlassButton } from "@/components/liquid-glass/glass-button";
import { Link } from "@/i18n/intent-link";

type DetectedTarget = "ios" | "android" | "default";

type Props = {
  defaultLabel: string;
  iosLabel: string;
  iosHref: string;
  androidLabel: string;
  androidUrl: string;
};

function detectTarget(): DetectedTarget {
  if (typeof navigator === "undefined") return "default";
  const ua = (navigator.userAgent || "").toLowerCase();
  const plat = (navigator.platform || "").toLowerCase();
  const isIPadOS = plat === "macintel" && (navigator.maxTouchPoints ?? 0) > 1;
  if (/iphone|ipad|ipod/.test(ua) || /iphone|ipad|ipod/.test(plat) || isIPadOS)
    return "ios";
  if (/android/.test(ua)) return "android";
  return "default";
}

export function HeroDownloadCta({
  defaultLabel,
  iosLabel,
  iosHref,
  androidLabel,
  androidUrl,
}: Props) {
  const [target, setTarget] = useState<DetectedTarget>("default");

  useEffect(() => {
    setTarget(detectTarget());
  }, []);

  const mobile = target === "ios" || target === "android";
  const label =
    target === "ios"
      ? iosLabel
      : target === "android"
        ? androidLabel
        : defaultLabel;

  return (
    <GlassButton
      asChild
      material="tinted"
      size="lg"
      pull={false}
      icon={<Download />}
      iconPosition="start"
      className="max-w-full bg-[#006bd6] whitespace-normal! text-white shadow-[0_6px_18px_-6px_rgba(0,100,230,0.45)]"
    >
      {mobile ? (
        <a
          href={target === "ios" ? iosHref : androidUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {label}
        </a>
      ) : (
        <Link href="/download">{label}</Link>
      )}
    </GlassButton>
  );
}
