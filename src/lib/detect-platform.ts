export type DownloadPlatform = "mac" | "win" | "linux" | "ios" | "android";

// Called after hydration so the public page stays static and cacheable.
export function detectPlatform(): DownloadPlatform | null {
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
