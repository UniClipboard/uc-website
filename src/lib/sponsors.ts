/**
 * Sponsor display shape + static config (channels, monogram fallback).
 *
 * This module is isomorphic — it is imported by both server and client
 * components, so it must NOT import any server-only code (DB, fs, sharp).
 * The live sponsor list is loaded from the database in
 * `src/lib/sponsors-store.ts` (server-only) and managed via the admin UI.
 */

export type SponsorTier = "gold" | "regular";

export type Sponsor = {
  /** Stable id (DB row id) — used as a React key. */
  id: string;
  /** Display name shown on the wall. */
  name: string;
  /** Optional link to their homepage / profile. */
  url?: string;
  /** Optional month they started sponsoring, e.g. "2026-01". */
  since?: string;
  /** Optional one-line shout-out shown under the name. */
  note?: string;
  /**
   * Optional avatar image URL. Resolves to the avatar-serving route for
   * uploaded images, or an external URL (e.g. GitHub CDN). When absent, the
   * wall falls back to a deterministic colour-tinted initials monogram.
   */
  avatar?: string;
  /** "gold" sponsors are highlighted and sorted to the front. */
  tier?: SponsorTier;
};

/** The orbit and the wall both open the same server-rendered profile. */
export const sponsorProfileId = (sponsor: Sponsor) =>
  `sponsor-profile-${sponsor.id}`;

/**
 * Where the "Sponsor" buttons point. The first entry is used as the primary
 * call-to-action across the page.
 */
export type SponsorChannel = {
  id: "afdian" | "github" | "kofi";
  label: string;
  href: string;
};

// 爱发电 only takes payment from mainland China, so it is the zh-only channel;
// every other locale gets Ko-fi. GitHub Sponsors 暂未开通（未绑卡），待开通后在
// 对应渠道列表中追加 { id: "github", ... } 即可。
const AFDIAN_CHANNEL: SponsorChannel = {
  id: "afdian",
  label: "爱发电",
  href: "https://afdian.com/a/mkdir700",
};

const KOFI_CHANNEL: SponsorChannel = {
  id: "kofi",
  label: "Ko-fi",
  href: "https://ko-fi.com/mkdir700",
};

export const sponsorChannels = (locale: string): SponsorChannel[] =>
  locale === "zh" ? [AFDIAN_CHANNEL] : [KOFI_CHANNEL];

export const GITHUB_REPO_URL = "https://github.com/UniClipboard/UniClipboard";
export const SPONSOR_CONTACT_EMAIL = "mkdir700@gmail.com";
export const SPONSOR_PAY_ANCHOR = "#sponsor-pay";
export const SPONSOR_CLOUD_TRAFFIC = {
  monthly: "200 MB",
  permanent: "2 GB",
} as const;

export const sponsorPrimaryChannel = (
  locale: string,
): SponsorChannel | undefined => sponsorChannels(locale)[0];

/**
 * Direct QR code sponsorship (WeChat Pay & Alipay) is shown on the Simplified
 * Chinese (`/zh/sponsor`) page as the zero-commission primary payment option,
 * with Afdian preserved as a secondary channel.
 */
export const hasDirectQrSponsor = (locale: string): boolean => locale === "zh";

export type DirectQrPaymentId = "wechat" | "alipay";

export type DirectQrPaymentMethod = {
  id: DirectQrPaymentId;
  /** Path under `public/` — replace the PNG file directly to go live. */
  qrSrc: string;
  /** Suggested filename when a mobile visitor taps "Save QR code". */
  downloadFilename: string;
  /** Official brand accent hex used for subtle card atmosphere & controls. */
  brandColor: string;
  /**
   * Flip to `false` once you replace `public/sponsor/{wechat,alipay}-qr.png`
   * with your real payment QR images.
   */
  isPlaceholder: boolean;
};

export const SPONSOR_DIRECT_QR_METHODS: readonly DirectQrPaymentMethod[] = [
  {
    id: "wechat",
    qrSrc: "/sponsor/wechat-qr.png",
    downloadFilename: "uniclipboard-wechat-pay.png",
    brandColor: "#07C160",
    isPlaceholder: false,
  },
  {
    id: "alipay",
    qrSrc: "/sponsor/alipay-qr.png",
    downloadFilename: "uniclipboard-alipay.png",
    brandColor: "#1677FF",
    isPlaceholder: false,
  },
] as const;

export type SponsorPrimaryCtaTarget = {
  href: string;
  external: boolean;
};

/**
 * Resolves where "Become a sponsor" / "You could be next" actions point:
 * on `zh`, smoothly scrolls to the on-page WeChat/Alipay QR stage; on other
 * locales, opens the external primary channel (Ko-fi).
 */
export const sponsorPrimaryCtaTarget = (
  locale: string,
): SponsorPrimaryCtaTarget | undefined => {
  if (hasDirectQrSponsor(locale)) {
    return { href: SPONSOR_PAY_ANCHOR, external: false };
  }
  const channel = sponsorPrimaryChannel(locale);
  if (!channel) return undefined;
  return { href: channel.href, external: true };
};

/**
 * Sponsor count at/above which the hero shows a milestone progress bar. Below
 * this, a near-empty bar ("1 of 10") reads as discouraging, so the hero shows a
 * simple avatar cluster instead. Raise/lower to taste as the wall grows.
 */
export const SPONSOR_MILESTONE_MIN = 8;

const SPONSOR_MILESTONES = [10, 25, 50, 100, 250, 500] as const;

/** The next milestone strictly above `count` (rounds up to 100s past the top). */
export function nextSponsorMilestone(count: number): number {
  return (
    SPONSOR_MILESTONES.find((m) => m > count) ??
    Math.ceil((count + 1) / 100) * 100
  );
}

/**
 * Deterministic monogram (initials + tint) for a sponsor without an avatar.
 * The tint backgrounds use low-alpha colours so they read well on both the
 * light (#fff) and dark (#161616) card surfaces.
 */
const MONOGRAM_TINTS = [
  "99,102,241", // indigo
  "16,185,129", // emerald
  "236,72,153", // pink
  "249,115,22", // orange
  "14,165,233", // sky
  "168,85,247", // purple
  "234,179,8", // amber
  "20,184,166", // teal
] as const;

export type Monogram = {
  initials: string;
  bg: string;
  fg: string;
};

export function monogramFor(name: string): Monogram {
  const trimmed = name.trim();
  const isLatin = /^[\x00-\x7F]+$/.test(trimmed);
  let initials: string;
  if (isLatin) {
    const parts = trimmed.split(/\s+/).filter(Boolean);
    initials =
      parts.length >= 2
        ? (parts[0][0] + parts[1][0]).toUpperCase()
        : trimmed.slice(0, 2).toUpperCase();
  } else {
    initials = trimmed.slice(0, 1);
  }

  let hash = 0;
  for (let i = 0; i < trimmed.length; i += 1) {
    hash = (hash * 31 + trimmed.charCodeAt(i)) | 0;
  }
  const rgb = MONOGRAM_TINTS[Math.abs(hash) % MONOGRAM_TINTS.length];

  return {
    initials,
    bg: `rgba(${rgb}, 0.14)`,
    fg: `rgb(${rgb})`,
  };
}
