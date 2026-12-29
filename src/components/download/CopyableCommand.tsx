"use client";

import { Check, ChevronRight, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export type CopyableCommandProps = {
  command: string;
  copyLabel: string;
  copiedLabel: string;
  copyFailedLabel?: string;
  dark?: boolean;
};

export function CopyableCommand({
  command,
  copyLabel,
  copiedLabel,
  copyFailedLabel,
  dark,
}: CopyableCommandProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const codeRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(
      () => setStatus("idle"),
      status === "failed" ? 6000 : 2000,
    );
    return () => clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setStatus("copied");
    } catch {
      if (codeRef.current)
        window.getSelection()?.selectAllChildren(codeRef.current);
      setStatus("failed");
    }
  }

  const label = status === "copied" ? copiedLabel : copyLabel;
  return (
    <div className="flex min-w-0 flex-col">
      <div
        className={
          dark
            ? "flex items-center gap-2 rounded-[14px] border border-white/15 bg-white/[0.06] px-3.5 py-2.5"
            : "flex min-h-14 grow items-center gap-2 rounded-[13px] bg-[#1c212c] px-4 py-2 text-white dark:bg-[#0b0c10] dark:ring-1 dark:ring-white/15"
        }
      >
        {!dark && !command.startsWith("https://") && (
          <ChevronRight
            size={16}
            aria-hidden
            className="hidden text-blue-300 xl:block"
          />
        )}
        <code
          ref={codeRef}
          dir="ltr"
          className={`min-w-0 flex-1 font-mono [overflow-wrap:anywhere] break-words whitespace-pre-wrap text-[#f5f5f7] select-all ${dark ? "text-[12.5px] leading-relaxed" : "text-[13px] leading-[1.45] sm:text-[14px]"}`}
        >
          {command}
        </code>
        <button
          type="button"
          data-copied={status === "copied" || undefined}
          onClick={copy}
          aria-label={label}
          title={label}
          className="inline-flex min-h-10 min-w-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-1 text-white/90 hover:bg-white/10 hover:text-white motion-safe:transition-colors"
        >
          {status === "copied" ? (
            <Check aria-hidden size={17} className="text-emerald-300" />
          ) : (
            <Copy aria-hidden size={17} />
          )}
          {!dark && (
            <span
              aria-hidden
              className="hidden max-w-32 text-start text-[13px] leading-tight font-medium lg:grid"
            >
              <span
                className={`col-start-1 row-start-1 ${status === "copied" ? "invisible" : ""}`}
              >
                {copyLabel}
              </span>
              <span
                className={`col-start-1 row-start-1 ${status === "copied" ? "" : "invisible"}`}
              >
                {copiedLabel}
              </span>
            </span>
          )}
        </button>
      </div>
      <span
        role="status"
        className={status === "failed" ? "mt-2 block text-sm" : "sr-only"}
      >
        {status === "failed"
          ? copyFailedLabel
          : status === "copied"
            ? copiedLabel
            : ""}
      </span>
    </div>
  );
}
