"use client";

import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Mail,
  Maximize2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";

import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import type {
  DirectQrPaymentId,
  DirectQrPaymentMethod,
  SponsorChannel,
} from "@/lib/sponsors";

export type DirectQrMethodCopy = {
  name: string;
  scanPrompt: string;
  recipientLabel: string;
  saveLabel: string;
  mobileGuide: string;
  zoomAriaLabel: string;
  switchToLabel: string;
  qrAlt: string;
};

export type SponsorQrPayCopy = {
  eyebrow: string;
  titleLine1: string;
  titleLine2: string;
  subtitle: string;
  stepsTitle: string;
  steps: readonly [
    { index: string; title: string; desc: string },
    { index: string; title: string; desc: string },
    { index: string; title: string; desc: string },
  ];
  copyEmail: string;
  copiedEmail: string;
  sendEmail: string;
  amountHint: string;
  placeholderBadge: string;
  saveQrShort: string;
  zoomLabel: string;
  clickToZoomHint: string;
  mobileTabsAriaLabel: string;
  closeDialogLabel: string;
  afdianPrompt: string;
  afdianCta: string;
  methods: Record<DirectQrPaymentId, DirectQrMethodCopy>;
};

type Props = {
  methods: readonly DirectQrPaymentMethod[];
  copy: SponsorQrPayCopy;
  contactEmail: string;
  claimMailHref: string;
  afdianChannel?: SponsorChannel;
};

/** Authentic WeChat double-bubble vector mark. */
function WeChatPayGlyph({ className = "size-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <path d="M9.15 4C5.2 4 2 6.72 2 10.08c0 1.9 1.04 3.6 2.66 4.71l-.66 2.02 2.34-1.17c.88.26 1.82.4 2.81.4.25 0 .49-.01.73-.04a5.28 5.28 0 0 1-.28-1.69c0-3.17 2.97-5.73 6.64-5.73.32 0 .64.02.95.06C16.51 5.98 13.17 4 9.15 4Zm-2.4 4.82a.92.92 0 1 1 0-1.84.92.92 0 0 1 0 1.84Zm4.79 0a.92.92 0 1 1 0-1.84.92.92 0 0 1 0 1.84Z" />
      <path d="M22 14.35c0-2.78-2.72-5.03-6.08-5.03-3.36 0-6.08 2.25-6.08 5.03 0 2.78 2.72 5.03 6.08 5.03.72 0 1.42-.1 2.07-.3l1.9.96-.54-1.67C20.95 17.44 22 15.98 22 14.35Zm-8.06-.82a.78.78 0 1 1 0-1.56.78.78 0 0 1 0 1.56Zm3.97 0a.78.78 0 1 1 0-1.56.78.78 0 0 1 0 1.56Z" />
    </svg>
  );
}

/** Crisp Alipay "支" mark inside clean geometric silhouette. */
function AlipayGlyph({ className = "size-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <path d="M21.42 15.65c-1.84-.74-4.14-1.57-5.6-2.06.78-1.45 1.38-3.09 1.72-4.79h-4.63V7.08h5.52V5.7h-5.52V3.5h-2.16v2.2H5.38v1.38h5.37v1.72H6.44v1.33h8.72a12.5 12.5 0 0 1-1.35 3.24c-2.55-.8-5.22-1.15-7.18-.26-1.47.67-2.29 1.98-2.07 3.38.24 1.52 1.65 2.75 3.87 2.75 2.24 0 4.35-1.15 6.06-3.18 1.92.95 4.49 2.24 6.13 3.16l.8-3.57ZM8.64 17.42c-1.33 0-2.12-.57-2.22-1.35-.11-.82.46-1.5 1.36-1.82 1.24-.44 3.04-.19 5.05.53-1.26 1.69-2.7 2.64-4.19 2.64Z" />
    </svg>
  );
}

function PaymentGlyph({
  id,
  className,
}: {
  id: DirectQrPaymentId;
  className?: string;
}) {
  return id === "wechat" ? (
    <WeChatPayGlyph className={className} />
  ) : (
    <AlipayGlyph className={className} />
  );
}

const BRAND_THEME: Record<
  DirectQrPaymentId,
  {
    badgeBg: string;
    aura: string;
    bracket: string;
    tabAccent: string;
    mobileBtn: string;
  }
> = {
  wechat: {
    badgeBg:
      "bg-[#07C160] text-white shadow-[0_6px_16px_-6px_rgba(7,193,96,0.6)]",
    aura: "radial-gradient(72% 58% at 50% 0%, rgba(7, 193, 96, 0.14) 0%, rgba(7, 193, 96, 0.03) 52%, transparent 78%)",
    bracket: "border-[#07C160]/45 group-hover/qr:border-[#07C160]/90",
    tabAccent: "text-[#07C160]",
    mobileBtn:
      "bg-[#07C160] text-white shadow-[0_10px_24px_-10px_rgba(7,193,96,0.7)] hover:bg-[#06ad56]",
  },
  alipay: {
    badgeBg:
      "bg-[#1677FF] text-white shadow-[0_6px_16px_-6px_rgba(22,119,255,0.6)]",
    aura: "radial-gradient(72% 58% at 50% 0%, rgba(22, 119, 255, 0.14) 0%, rgba(22, 119, 255, 0.03) 52%, transparent 78%)",
    bracket: "border-[#1677FF]/45 group-hover/qr:border-[#1677FF]/90",
    tabAccent: "text-[#1677FF]",
    mobileBtn:
      "bg-[#1677FF] text-white shadow-[0_10px_24px_-10px_rgba(22,119,255,0.7)] hover:bg-[#0e68e6]",
  },
};

const BRACKET_POSITIONS = [
  "-top-2.5 -left-2.5 rounded-tl-[10px] border-t-2 border-l-2",
  "-top-2.5 -right-2.5 rounded-tr-[10px] border-t-2 border-r-2",
  "-bottom-2.5 -left-2.5 rounded-bl-[10px] border-b-2 border-l-2",
  "-bottom-2.5 -right-2.5 rounded-br-[10px] border-b-2 border-r-2",
] as const;

/**
 * Pure-white QR stage framed by brand-tinted corner viewfinder brackets.
 * Always keeps a pure `#ffffff` quiet zone even in dark mode so phone cameras
 * lock onto the QR matrix reliably in dim rooms.
 */
function QrOpticalFrame({
  method,
  qrAlt,
  sizeClass = "w-[188px] lg:w-[200px]",
}: {
  method: DirectQrPaymentMethod;
  qrAlt: string;
  sizeClass?: string;
}) {
  const theme = BRAND_THEME[method.id];
  return (
    <div className="relative mx-auto w-fit">
      {BRACKET_POSITIONS.map((pos) => (
        <span
          key={pos}
          aria-hidden
          className={`pointer-events-none absolute size-4 transition-colors duration-200 ${pos} ${theme.bracket}`}
        />
      ))}
      <div className="rounded-[20px] bg-white p-3 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.18)] ring-1 ring-black/[0.07]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={method.qrSrc}
          alt={qrAlt}
          width={640}
          height={640}
          loading="lazy"
          decoding="async"
          className={`block aspect-square ${sizeClass} rounded-[10px] object-contain`}
        />
      </div>
    </div>
  );
}

export function SponsorQrPayInteractive({
  methods,
  copy,
  contactEmail,
  claimMailHref,
  afdianChannel,
}: Props) {
  const [activeMobileId, setActiveMobileId] = useState<DirectQrPaymentId>(
    methods[0]?.id ?? "wechat",
  );
  const [zoomedId, setZoomedId] = useState<DirectQrPaymentId | null>(null);
  const [emailCopied, setEmailCopied] = useState(false);

  const dialogTitleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const activeMobileMethod =
    methods.find((m) => m.id === activeMobileId) ?? methods[0];
  const zoomedMethod = zoomedId
    ? (methods.find((m) => m.id === zoomedId) ?? null)
    : null;

  const openZoom = useCallback(
    (id: DirectQrPaymentId, trigger: HTMLElement | null) => {
      lastTriggerRef.current = trigger;
      setZoomedId(id);
    },
    [],
  );

  const closeZoom = useCallback(() => {
    setZoomedId(null);
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, []);

  useEffect(() => {
    if (!zoomedId) return;
    closeButtonRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeZoom();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [zoomedId, closeZoom]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts; mailto stays available.
    }
  };

  const tabOptions = methods.map((m) => ({
    value: m.id,
    label: copy.methods[m.id].name,
    icon: (
      <PaymentGlyph
        id={m.id}
        className={`size-4 ${BRAND_THEME[m.id].tabAccent}`}
      />
    ),
  }));

  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-12">
        {/* Left column on desktop (below QR on mobile so tapping "#sponsor-pay" lands right on the QR code) */}
        <div className="bento-tile order-2 flex flex-col justify-between p-7 md:p-9 lg:order-1 lg:col-span-5">
          <div>
            <p className="text-[13px] font-semibold tracking-[0.04em] text-[#0071e3] uppercase dark:text-[#2997ff]">
              {copy.eyebrow}
            </p>
            <h2
              className="mt-2.5 text-[#1d1d1f] dark:text-[#f5f5f7]"
              style={{
                fontSize: "clamp(1.75rem, 3.1vw, 2.35rem)",
                fontWeight: 600,
                letterSpacing: "-0.034em",
                lineHeight: 1.15,
              }}
            >
              <span className="block">{copy.titleLine1}</span>
              <span className="block">{copy.titleLine2}</span>
            </h2>
            <p className="mt-3.5 text-[15px] leading-[1.62] text-[#6e6e73] dark:text-[#a1a1a6]">
              {copy.subtitle}
            </p>

            {/* 3-step sponsor wall claim timeline */}
            <div className="mt-7 border-t border-[var(--bento-border)] pt-6">
              <p className="text-[12px] font-semibold tracking-[0.05em] text-[#86868b] uppercase">
                {copy.stepsTitle}
              </p>
              <ol className="mt-4 space-y-3.5">
                {copy.steps.map((step) => (
                  <li key={step.index} className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-6 w-7 flex-none items-center justify-center rounded-lg bg-[var(--bento-tile-muted)] font-mono text-[11px] font-semibold text-[#0071e3] tabular-nums ring-1 ring-[var(--bento-border)] dark:text-[#2997ff]">
                      {step.index}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[14px] leading-snug font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-[13px] leading-[1.55] text-[#6e6e73] dark:text-[#a1a1a6]">
                        {step.desc}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              {/* Inline email copy + mailto utility */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--bento-border)] bg-[var(--bento-tile-muted)] p-2 ps-3.5">
                <span className="min-w-0 truncate font-mono text-[13px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
                  {contactEmail}
                </span>
                <div className="flex flex-none items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--bento-border)] bg-[var(--bento-tile)] px-2.5 text-[12px] font-medium text-[#1d1d1f] transition-colors hover:border-[var(--bento-border-hover)] dark:text-[#f5f5f7]"
                  >
                    {emailCopied ? (
                      <>
                        <Check
                          className="size-3.5 text-emerald-500"
                          aria-hidden
                        />
                        <span>{copy.copiedEmail}</span>
                      </>
                    ) : (
                      <>
                        <Copy
                          className="size-3.5 text-[#6e6e73] dark:text-[#a1a1a6]"
                          aria-hidden
                        />
                        <span>{copy.copyEmail}</span>
                      </>
                    )}
                  </button>
                  <a
                    href={claimMailHref}
                    className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-[#0071e3]/10 px-2.5 text-[12px] font-medium text-[#0071e3] transition-colors hover:bg-[#0071e3]/16 dark:bg-[#2997ff]/15 dark:text-[#2997ff] dark:hover:bg-[#2997ff]/24"
                  >
                    <Mail className="size-3.5" aria-hidden />
                    <span>{copy.sendEmail}</span>
                  </a>
                </div>
              </div>
              <span className="sr-only" aria-live="polite">
                {emailCopied ? copy.copiedEmail : ""}
              </span>
            </div>
          </div>

          {/* Secondary alternative: Afdian */}
          {afdianChannel && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--bento-border)] pt-5">
              <span className="text-[13px] text-[#6e6e73] dark:text-[#a1a1a6]">
                {copy.afdianPrompt}
              </span>
              <a
                href={afdianChannel.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-[var(--bento-border)] bg-[var(--bento-tile-muted)] px-3.5 py-1.5 text-[13px] font-medium text-[#1d1d1f] transition-colors hover:border-[#0071e3]/40 hover:text-[#0071e3] dark:text-[#f5f5f7] dark:hover:border-[#2997ff]/50 dark:hover:text-[#2997ff]"
              >
                <span>{copy.afdianCta}</span>
                <ArrowUpRight className="size-3.5" aria-hidden />
              </a>
            </div>
          )}
        </div>

        {/* Right column on desktop (first on mobile for immediate QR visibility) */}
        <div className="order-1 lg:order-2 lg:col-span-7">
          {/* Desktop / Tablet: Both WeChat Pay & Alipay visible simultaneously for zero-click phone scan */}
          <div className="hidden h-full md:grid md:grid-cols-2 md:gap-5">
            {methods.map((method) => {
              const mCopy = copy.methods[method.id];
              const theme = BRAND_THEME[method.id];
              return (
                <div
                  key={method.id}
                  className="bento-tile relative flex h-full flex-col justify-between overflow-hidden p-6 lg:p-7"
                >
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0"
                    style={{ background: theme.aura }}
                  />

                  {/* Card header */}
                  <div className="relative flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex size-10 flex-none items-center justify-center rounded-[13px] ${theme.badgeBg}`}
                      >
                        <PaymentGlyph id={method.id} className="size-5" />
                      </span>
                      <div>
                        <h3 className="text-[17px] leading-tight font-semibold tracking-[-0.02em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                          {mCopy.name}
                        </h3>
                        <p className="mt-0.5 text-[12.5px] text-[#6e6e73] dark:text-[#a1a1a6]">
                          {mCopy.scanPrompt}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => openZoom(method.id, e.currentTarget)}
                      aria-label={mCopy.zoomAriaLabel}
                      className="inline-flex size-9 flex-none cursor-pointer items-center justify-center rounded-full border border-[var(--bento-border)] bg-[var(--bento-tile-muted)]/85 text-[#6e6e73] transition-colors hover:border-[var(--bento-border-hover)] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-[#f5f5f7]"
                    >
                      <Maximize2 className="size-4" aria-hidden />
                    </button>
                  </div>

                  {/* Interactive QR optical stage */}
                  <div className="relative my-7 flex flex-col items-center">
                    <button
                      type="button"
                      onClick={(e) => openZoom(method.id, e.currentTarget)}
                      aria-label={mCopy.zoomAriaLabel}
                      className="group/qr cursor-pointer rounded-[26px] p-2.5 transition-transform duration-200 hover:scale-[1.015] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0071e3]"
                    >
                      <QrOpticalFrame method={method} qrAlt={mCopy.qrAlt} />
                    </button>
                    <p className="mt-3.5 text-[12px] text-[#86868b]">
                      {mCopy.recipientLabel} · {copy.amountHint}
                    </p>
                    {method.isPlaceholder && (
                      <span className="mt-2 inline-flex items-center rounded-full border border-amber-500/25 bg-amber-500/[0.09] px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:border-amber-400/25 dark:text-amber-300">
                        {copy.placeholderBadge}
                      </span>
                    )}
                  </div>

                  {/* Card footer actions */}
                  <div className="relative flex items-center justify-between gap-2 border-t border-[var(--bento-border)] pt-4">
                    <a
                      href={method.qrSrc}
                      download={method.downloadFilename}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--bento-border)] bg-[var(--bento-tile-muted)] px-3.5 py-1.5 text-[12.5px] font-medium text-[#1d1d1f] transition-colors hover:border-[var(--bento-border-hover)] hover:bg-[var(--bento-tile)] dark:text-[#f5f5f7]"
                    >
                      <Download className="size-3.5" aria-hidden />
                      <span>{copy.saveQrShort}</span>
                    </a>
                    <button
                      type="button"
                      onClick={(e) => openZoom(method.id, e.currentTarget)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-medium text-[#6e6e73] transition-colors hover:bg-[var(--bento-tile-muted)] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-[#f5f5f7]"
                    >
                      <Maximize2 className="size-3.5" aria-hidden />
                      <span>{copy.zoomLabel}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mobile: Liquid Glass segmented switcher + single focused QR + save-to-album flow */}
          {activeMobileMethod && (
            <div className="bento-tile relative overflow-hidden p-5 sm:p-6 md:hidden">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{ background: BRAND_THEME[activeMobileMethod.id].aura }}
              />

              <div className="relative flex flex-col items-center">
                <GlassTabs
                  aria-label={copy.mobileTabsAriaLabel}
                  size="md"
                  value={activeMobileMethod.id}
                  onValueChange={setActiveMobileId}
                  options={tabOptions}
                  className="bg-black/[0.06] dark:bg-white/[0.1]"
                />

                <div className="mt-5 flex w-full items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex size-9 flex-none items-center justify-center rounded-[11px] ${BRAND_THEME[activeMobileMethod.id].badgeBg}`}
                    >
                      <PaymentGlyph
                        id={activeMobileMethod.id}
                        className="size-4.5"
                      />
                    </span>
                    <div>
                      <p className="text-[15.5px] leading-tight font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                        {copy.methods[activeMobileMethod.id].name}
                      </p>
                      <p className="text-[12px] text-[#6e6e73] dark:text-[#a1a1a6]">
                        {copy.methods[activeMobileMethod.id].scanPrompt}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) =>
                      openZoom(activeMobileMethod.id, e.currentTarget)
                    }
                    aria-label={
                      copy.methods[activeMobileMethod.id].zoomAriaLabel
                    }
                    className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-[var(--bento-border)] bg-[var(--bento-tile-muted)] text-[#6e6e73] dark:text-[#a1a1a6]"
                  >
                    <Maximize2 className="size-4" aria-hidden />
                  </button>
                </div>

                {/* Keep <img> directly touchable on mobile so native long-press Save / WeChat Recognize works */}
                <div className="mt-6 mb-3">
                  <QrOpticalFrame
                    method={activeMobileMethod}
                    qrAlt={copy.methods[activeMobileMethod.id].qrAlt}
                    sizeClass="w-[220px]"
                  />
                </div>

                <p className="text-[12px] text-[#86868b]">
                  {copy.methods[activeMobileMethod.id].recipientLabel} ·{" "}
                  {copy.amountHint}
                </p>

                {activeMobileMethod.isPlaceholder && (
                  <span className="mt-2 inline-flex items-center rounded-full border border-amber-500/25 bg-amber-500/[0.09] px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:border-amber-400/25 dark:text-amber-300">
                    {copy.placeholderBadge}
                  </span>
                )}

                <a
                  href={activeMobileMethod.qrSrc}
                  download={activeMobileMethod.downloadFilename}
                  className={`mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-5 text-[14.5px] font-semibold transition-colors ${BRAND_THEME[activeMobileMethod.id].mobileBtn}`}
                >
                  <Download className="size-4" aria-hidden />
                  <span>{copy.methods[activeMobileMethod.id].saveLabel}</span>
                </a>

                <p className="mt-3 text-center text-[12.5px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1a6]">
                  {copy.methods[activeMobileMethod.id].mobileGuide}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* High-contrast enlarged QR Lightbox for scanning from a distance */}
      {zoomedMethod && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={dialogTitleId}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            aria-hidden
            onClick={closeZoom}
            className="fixed inset-0 bg-black/65 backdrop-blur-md transition-opacity"
          />

          <div className="relative z-10 w-full max-w-[380px] overflow-hidden rounded-[30px] border border-[var(--bento-border)] bg-[var(--bento-tile)] p-6 shadow-[0_32px_90px_-18px_rgba(0,0,0,0.55)]">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{ background: BRAND_THEME[zoomedMethod.id].aura }}
            />

            <div className="relative flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className={`inline-flex size-10 flex-none items-center justify-center rounded-[13px] ${BRAND_THEME[zoomedMethod.id].badgeBg}`}
                >
                  <PaymentGlyph id={zoomedMethod.id} className="size-5" />
                </span>
                <div>
                  <h3
                    id={dialogTitleId}
                    className="text-[17px] leading-tight font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]"
                  >
                    {copy.methods[zoomedMethod.id].name}
                  </h3>
                  <p className="mt-0.5 text-[12.5px] text-[#6e6e73] dark:text-[#a1a1a6]">
                    {copy.methods[zoomedMethod.id].scanPrompt}
                  </p>
                </div>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeZoom}
                aria-label={copy.closeDialogLabel}
                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-[var(--bento-border)] bg-[var(--bento-tile-muted)] text-[#6e6e73] transition-colors hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-[#f5f5f7]"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>

            <div className="relative my-7 flex flex-col items-center">
              <QrOpticalFrame
                method={zoomedMethod}
                qrAlt={copy.methods[zoomedMethod.id].qrAlt}
                sizeClass="w-[260px] sm:w-[276px]"
              />
              <p className="mt-4 text-[12.5px] text-[#86868b]">
                {copy.methods[zoomedMethod.id].recipientLabel} ·{" "}
                {copy.amountHint}
              </p>
              {zoomedMethod.isPlaceholder && (
                <span className="mt-2 inline-flex items-center rounded-full border border-amber-500/25 bg-amber-500/[0.09] px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:border-amber-400/25 dark:text-amber-300">
                  {copy.placeholderBadge}
                </span>
              )}
            </div>

            <div className="relative flex items-center justify-between gap-2 border-t border-[var(--bento-border)] pt-4">
              <a
                href={zoomedMethod.qrSrc}
                download={zoomedMethod.downloadFilename}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--bento-border)] bg-[var(--bento-tile-muted)] px-4 py-2 text-[13px] font-medium text-[#1d1d1f] transition-colors hover:border-[var(--bento-border-hover)] dark:text-[#f5f5f7]"
              >
                <Download className="size-3.5" aria-hidden />
                <span>{copy.saveQrShort}</span>
              </a>

              {methods
                .filter((other) => other.id !== zoomedMethod.id)
                .map((other) => (
                  <button
                    key={other.id}
                    type="button"
                    onClick={() => setZoomedId(other.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-medium text-[#6e6e73] transition-colors hover:bg-[var(--bento-tile-muted)] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-[#f5f5f7]"
                  >
                    <PaymentGlyph
                      id={other.id}
                      className={`size-3.5 ${BRAND_THEME[other.id].tabAccent}`}
                    />
                    <span>{copy.methods[other.id].switchToLabel}</span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
