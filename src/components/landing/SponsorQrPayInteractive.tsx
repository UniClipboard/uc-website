"use client";

import {
  ArrowUpRight,
  Check,
  ChevronDown,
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
  title: string;
  subtitle: string;
  stepsTitle: string;
  steps: readonly string[];
  copyEmail: string;
  copiedEmail: string;
  sendEmail: string;
  amountHint: string;
  placeholderBadge: string;
  saveQrShort: string;
  zoomLabel: string;
  copyError: string;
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
      "bg-[#07C160] text-[#072617] shadow-[0_10px_24px_-10px_rgba(7,193,96,0.7)] hover:bg-[#06ad56]",
  },
  alipay: {
    badgeBg:
      "bg-[#1677FF] text-white shadow-[0_6px_16px_-6px_rgba(22,119,255,0.6)]",
    aura: "radial-gradient(72% 58% at 50% 0%, rgba(22, 119, 255, 0.14) 0%, rgba(22, 119, 255, 0.03) 52%, transparent 78%)",
    bracket: "border-[#1677FF]/45 group-hover/qr:border-[#1677FF]/90",
    tabAccent: "text-[#1677FF]",
    mobileBtn:
      "bg-[#1262d6] text-white shadow-[0_10px_24px_-10px_rgba(22,119,255,0.7)] hover:bg-[#0b55bd]",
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
  sizeClass,
}: {
  method: DirectQrPaymentMethod;
  qrAlt: string;
  sizeClass: string;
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
  const [copyStatus, setCopyStatus] = useState<"idle" | "success" | "error">(
    "idle",
  );

  const dialogTitleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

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
    const dialog = dialogRef.current;
    dialog?.showModal();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
      dialog?.close();
    };
  }, [zoomedId]);

  useEffect(() => {
    if (copyStatus === "idle") return;
    const timeout = window.setTimeout(() => setCopyStatus("idle"), 3000);
    return () => window.clearTimeout(timeout);
  }, [copyStatus]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopyStatus("success");
    } catch {
      setCopyStatus("error");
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
      <div className="mx-auto max-w-[640px] text-center">
        <p className="text-[13px] font-semibold tracking-wide text-[var(--sponsor-accent)]">
          {copy.eyebrow}
        </p>
        <h2
          id="pay-title"
          className="mt-2 text-[clamp(1.85rem,4vw,2.75rem)] leading-tight font-semibold tracking-tight"
        >
          {copy.title}
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-balance text-[var(--apple-ink-secondary)]">
          {copy.subtitle}
        </p>
        <div className="mt-5 flex justify-center md:hidden">
          <GlassTabs
            aria-label={copy.mobileTabsAriaLabel}
            size="md"
            value={activeMobileId}
            onValueChange={setActiveMobileId}
            options={tabOptions}
            className="bg-white/10"
          />
        </div>
        <div className="mt-6 md:mt-9 md:grid md:grid-cols-2 md:gap-8">
          {methods.map((method) => {
            const labels = copy.methods[method.id];
            const theme = BRAND_THEME[method.id];
            return (
              <div
                key={method.id}
                className={
                  method.id === activeMobileId ? "block" : "hidden md:block"
                }
              >
                <h3 className="mb-6 hidden items-center justify-center gap-2 text-lg font-semibold md:flex">
                  <span
                    className={`grid size-7 place-items-center rounded-lg ${theme.badgeBg}`}
                  >
                    <PaymentGlyph id={method.id} />
                  </span>
                  {labels.name}
                </h3>
                <div className="relative mx-auto w-fit">
                  <QrOpticalFrame
                    method={method}
                    qrAlt={labels.qrAlt}
                    sizeClass="w-[min(54vw,196px)] md:w-[180px]"
                  />
                  <p className="mt-4 text-[13px] text-[var(--apple-ink-secondary)]">
                    {labels.recipientLabel}
                  </p>
                  {method.isPlaceholder && (
                    <p className="mt-2 text-xs text-amber-300">
                      {copy.placeholderBadge}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={(e) => openZoom(method.id, e.currentTarget)}
                    aria-label={labels.zoomAriaLabel}
                    className="absolute -end-10 -bottom-3 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-full text-sm text-[var(--apple-ink-secondary)] hover:text-[var(--sponsor-accent)] md:static md:mt-1 md:px-3 md:before:absolute md:before:inset-x-0 md:before:top-0 md:before:aspect-square md:before:cursor-zoom-in"
                  >
                    <Maximize2 className="size-4" aria-hidden />
                    <span className="hidden md:inline">{copy.zoomLabel}</span>
                  </button>
                  <a
                    href={method.qrSrc}
                    download={method.downloadFilename}
                    className="hidden min-h-11 items-center gap-1.5 rounded-full px-3 text-sm text-[var(--apple-ink-secondary)] hover:text-[var(--sponsor-accent)] md:inline-flex"
                  >
                    <Download className="size-4" aria-hidden />
                    {copy.saveQrShort}
                  </a>
                </div>
                {method.id === activeMobileId && (
                  <div className="mx-auto mt-4 max-w-xs md:hidden">
                    <a
                      href={method.qrSrc}
                      download={method.downloadFilename}
                      className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold ${theme.mobileBtn}`}
                    >
                      <Download className="size-4" aria-hidden />
                      {labels.saveLabel}
                    </a>
                    <p className="mt-2.5 text-[13px] leading-relaxed text-balance text-[var(--apple-ink-secondary)]">
                      {labels.mobileGuide}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {afdianChannel && (
          <p className="mt-2 text-sm text-[var(--apple-ink-secondary)]">
            {copy.afdianPrompt}
            <a
              href={afdianChannel.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1 text-[var(--sponsor-accent)] hover:underline"
            >
              {copy.afdianCta}
              <ArrowUpRight className="size-4" aria-hidden />
            </a>
          </p>
        )}
        <details
          id="sponsor-claim"
          className="group mt-4 scroll-mt-24 border-y border-[var(--bento-border)] text-start"
        >
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 px-1 font-semibold hover:text-[var(--sponsor-accent)] [&::-webkit-details-marker]:hidden">
            <span className="inline-flex items-center gap-2">
              <Mail
                className="size-5 text-[var(--sponsor-accent)]"
                aria-hidden
              />
              {copy.stepsTitle}
            </span>
            <ChevronDown
              aria-hidden
              className="size-5 group-open:rotate-180 motion-safe:transition-transform"
            />
          </summary>
          <ol className="list-decimal space-y-2 ps-6 text-sm leading-relaxed text-[var(--apple-ink-secondary)] marker:text-[var(--sponsor-accent)]">
            {copy.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <div className="mt-4 mb-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[var(--bento-tile-muted)] px-4 py-2 text-sm">
            <span className="select-all">{contactEmail}</span>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 hover:underline"
              >
                {copyStatus === "success" ? (
                  <>
                    <Check className="size-4" aria-hidden />
                    {copy.copiedEmail}
                  </>
                ) : (
                  <>
                    <Copy className="size-4" aria-hidden />
                    {copy.copyEmail}
                  </>
                )}
              </button>
              <a
                href={claimMailHref}
                className="inline-flex min-h-11 items-center gap-1.5 text-[var(--sponsor-accent)] hover:underline"
              >
                <Mail className="size-4" aria-hidden />
                {copy.sendEmail}
              </a>
            </div>
            <span
              role="status"
              className={
                copyStatus === "error"
                  ? "w-full text-[var(--sponsor-accent)]"
                  : "sr-only"
              }
            >
              {copyStatus === "error"
                ? copy.copyError
                : copyStatus === "success"
                  ? copy.copiedEmail
                  : ""}
            </span>
          </div>
        </details>
      </div>

      {/* High-contrast enlarged QR Lightbox for scanning from a distance */}
      {zoomedMethod && (
        <dialog
          ref={dialogRef}
          onCancel={closeZoom}
          aria-modal="true"
          aria-labelledby={dialogTitleId}
          className="fixed inset-0 m-auto max-h-none max-w-none bg-transparent p-4 text-[var(--apple-ink)] backdrop:bg-black/65 backdrop:backdrop-blur-md"
        >
          <div aria-hidden onClick={closeZoom} className="fixed inset-0" />

          <div className="relative z-10 max-h-[90svh] w-[min(380px,100vw-32px)] overflow-y-auto rounded-[30px] border border-[var(--bento-border)] bg-[var(--bento-tile)] p-6 shadow-[0_32px_90px_-18px_rgba(0,0,0,0.55)]">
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
                    className="text-[17px] leading-tight font-semibold text-[var(--apple-ink)]"
                  >
                    {copy.methods[zoomedMethod.id].name}
                  </h3>
                  <p className="mt-0.5 text-[12.5px] text-[var(--apple-ink-secondary)]">
                    {copy.methods[zoomedMethod.id].scanPrompt}
                  </p>
                </div>
              </div>
              <button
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
                sizeClass="w-[min(60vw,276px)]"
              />
              <p className="mt-4 text-[12.5px] text-[var(--apple-ink-secondary)]">
                {copy.methods[zoomedMethod.id].recipientLabel} ·{" "}
                {copy.amountHint}
              </p>
              {zoomedMethod.isPlaceholder && (
                <span className="mt-2 inline-flex items-center rounded-full border border-amber-500/25 bg-amber-500/[0.09] px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:border-amber-400/25 dark:text-amber-300">
                  {copy.placeholderBadge}
                </span>
              )}
            </div>

            <div className="relative flex flex-wrap items-center justify-between gap-2 border-t border-[var(--bento-border)] pt-4">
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
        </dialog>
      )}
    </>
  );
}
