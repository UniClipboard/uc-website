"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

import { GlassButton } from "@/components/liquid-glass/glass-button";

export function CliCopyButton({
  command,
  className,
}: {
  command: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in non-secure contexts; ignore cleanly.
    }
  };

  return (
    <GlassButton
      material="clear"
      size="sm"
      tint={0.2}
      tempo="quick"
      icon={
        copied ? (
          <Check className="size-3.5 text-emerald-400" />
        ) : (
          <Copy className="size-3.5" />
        )
      }
      iconPosition="start"
      onClick={handleCopy}
      aria-label={copied ? "Copied" : "Copy command"}
      className={className}
    >
      {copied ? "Copied" : "Copy"}
    </GlassButton>
  );
}
