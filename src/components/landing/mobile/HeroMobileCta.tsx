"use client";

import { useEffect, useState } from "react";

import { Link } from "@/i18n/navigation";

type DetectedTarget = "ios" | "android" | "default";

type Props = {
  defaultLabel: string;
  defaultHref: string;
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

export function HeroMobileCta({
  defaultLabel,
  defaultHref,
  iosLabel,
  iosHref,
  androidLabel,
  androidUrl,
}: Props) {
  const [target, setTarget] = useState<DetectedTarget>("default");

  useEffect(() => {
    setTarget(detectTarget());
  }, []);

  let label = defaultLabel;
  let href = defaultHref;
  let external = false;

  if (target === "ios") {
    label = iosLabel;
    href = iosHref;
    external = !iosHref.startsWith("/") && !iosHref.startsWith("#");
  } else if (target === "android") {
    label = androidLabel;
    href = androidUrl;
    external = true;
  }

  const baseClass =
    "bg-primary text-primary-foreground mb-5 flex w-full items-center justify-center rounded-[10px] px-5 py-3.5 text-[15px] font-medium transition-colors hover:bg-primary/90";

  const isInternalRoute = href.startsWith("/");

  if (isInternalRoute) {
    return (
      <Link href={href} aria-label={label} className={baseClass}>
        <span suppressHydrationWarning>{label}</span>
      </Link>
    );
  }

  return (
    <a
      href={href}
      aria-label={label}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={baseClass}
    >
      <span suppressHydrationWarning>{label}</span>
    </a>
  );
}
