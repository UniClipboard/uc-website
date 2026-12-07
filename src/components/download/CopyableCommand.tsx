"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export type CopyableCommandProps = {
  command: string;
  copyLabel: string;
  copiedLabel: string;
  /**
   * "wrap": multi-line, wraps long commands (use in narrow cards).
   * "nowrap": single line with horizontal scroll (use when the command should
   * read as one shell line).
   */
  layout?: "wrap" | "nowrap";
  /** Show a leading `$` prompt glyph. */
  prompt?: boolean;
  /** Render on an always-dark obsidian surface. */
  dark?: boolean;
};

export function CopyableCommand({
  command,
  copyLabel,
  copiedLabel,
  layout = "wrap",
  prompt = false,
  dark = false,
}: CopyableCommandProps) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    },
    [],
  );

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      // copy may fail in privacy modes; silently degrade
    }
  };

  return (
    <div
      className={
        dark
          ? "group/cmd relative flex items-start gap-2 rounded-[14px] border border-white/[0.12] bg-white/[0.06] px-3.5 py-2.5 transition-colors hover:border-white/[0.22]"
          : "group/cmd relative flex items-start gap-2 rounded-[14px] border border-black/[0.08] bg-[#111114]/[0.04] px-3.5 py-2.5 transition-colors hover:border-black/[0.14] dark:border-white/[0.1] dark:bg-black/45 dark:hover:border-white/[0.18]"
      }
    >
      {prompt && (
        <span
          aria-hidden
          className={
            dark
              ? "shrink-0 font-mono text-[12px] leading-[1.6] text-[#2997ff] select-none"
              : "shrink-0 font-mono text-[12px] leading-[1.6] text-[#0071e3] select-none dark:text-[#2997ff]"
          }
        >
          $
        </span>
      )}
      <code
        className={
          layout === "nowrap"
            ? `min-w-0 flex-1 overflow-x-auto font-mono text-[12.5px] leading-[1.6] tracking-[-0.005em] whitespace-nowrap [-webkit-overflow-scrolling:touch] ${dark ? "text-[#f5f5f7]" : "text-[#1d1d1f] dark:text-[#f5f5f7]"}`
            : `block min-w-0 flex-1 font-mono text-[12.5px] leading-[1.6] tracking-[-0.005em] [overflow-wrap:anywhere] whitespace-pre-wrap ${dark ? "text-[#f5f5f7]" : "text-[#1d1d1f] dark:text-[#f5f5f7]"}`
        }
      >
        {command}
      </code>
      <button
        type="button"
        onClick={onCopy}
        aria-label={copied ? copiedLabel : copyLabel}
        title={copied ? copiedLabel : copyLabel}
        className={
          dark
            ? "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-white/65 transition-colors hover:bg-white/[0.12] hover:text-white md:size-7"
            : "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-[#6e6e73] transition-colors hover:bg-black/[0.06] hover:text-[#1d1d1f] md:size-7 dark:text-[#a1a1a6] dark:hover:bg-white/[0.1] dark:hover:text-white"
        }
      >
        {copied ? (
          <Check size={14} className="text-emerald-400" />
        ) : (
          <Copy size={14} />
        )}
      </button>
    </div>
  );
}
