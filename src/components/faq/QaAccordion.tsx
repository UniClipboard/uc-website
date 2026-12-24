"use client";

import { ArrowUpRight } from "lucide-react";
import { Fragment, useEffect, useState } from "react";

import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionTrigger,
} from "@/components/liquid-glass/glass-accordion";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { cn } from "@/lib/utils";

export type QaItem = {
  q: string;
  a: string;
  cta?: { label: string; href: string };
};

export type QaAccordionProps = {
  items: QaItem[];
  /** Index of the item open by default. Pass `null` to start all closed. Default: `0`. */
  defaultOpenIndex?: number | null;
  /** Optional URL hash -> item index map (e.g. `{ "#faq-mobile": 4 }`). */
  hashMap?: Record<string, number>;
  /** Allow multiple tiles to remain open at once. Default: `false`. */
  multiple?: boolean;
  /** Optional extra className for the GlassAccordion root. */
  className?: string;
};

function renderAnswerText(text: string) {
  if (!text.includes("`")) return text;
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.length >= 2 && part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="mx-0.5 inline-block rounded-md border border-black/[0.08] bg-black/[0.045] px-1.5 py-0.5 font-mono text-[0.875em] leading-snug text-[#1d1d1f] dark:border-white/[0.12] dark:bg-white/[0.08] dark:text-[#f5f5f7]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

export function QaAccordion({
  items,
  defaultOpenIndex = 0,
  hashMap,
  multiple = false,
  className,
}: QaAccordionProps) {
  const initialOpen =
    defaultOpenIndex !== null &&
    defaultOpenIndex >= 0 &&
    defaultOpenIndex < items.length
      ? [`item-${defaultOpenIndex}`]
      : [];

  const [value, setValue] = useState<string[]>(initialOpen);

  const hashMapKey = hashMap ? JSON.stringify(hashMap) : "";

  useEffect(() => {
    if (!hashMapKey) return;
    const map = JSON.parse(hashMapKey) as Record<string, number>;
    const sync = () => {
      const target = map[window.location.hash];
      if (typeof target === "number" && target >= 0 && target < items.length) {
        setValue([`item-${target}`]);
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [hashMapKey, items.length]);

  if (items.length === 0) return null;

  return (
    <GlassAccordion
      variant="tiles"
      tempo="quick"
      multiple={multiple}
      keepMounted
      hiddenUntilFound
      value={value}
      onValueChange={setValue}
      className={cn("w-full", className)}
    >
      {items.map((it, i) => (
        <GlassAccordionItem key={i} value={`item-${i}`}>
          <GlassAccordionTrigger className="py-4 text-start text-[16px] leading-[1.45] font-medium tracking-[-0.012em] hover:no-underline">
            {it.q}
          </GlassAccordionTrigger>
          <GlassAccordionContent className="pt-0.5 pb-5 text-[14.5px] leading-[1.68] whitespace-pre-line">
            <p>{renderAnswerText(it.a)}</p>
            {it.cta && (
              <div className="mt-4">
                <GlassButton
                  asChild
                  material="tinted"
                  size="sm"
                  icon={<ArrowUpRight className="size-3.5" />}
                  iconPosition="end"
                  className="bg-[#0071e3] text-white"
                >
                  <a href={it.cta.href}>{it.cta.label}</a>
                </GlassButton>
              </div>
            )}
          </GlassAccordionContent>
        </GlassAccordionItem>
      ))}
    </GlassAccordion>
  );
}
