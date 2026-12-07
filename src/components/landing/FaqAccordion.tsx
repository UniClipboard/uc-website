"use client";

import { ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";

import { GlassButton } from "@/components/liquid-glass";
import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionTrigger,
} from "@/components/liquid-glass/glass-accordion";

export type FaqItem = {
  q: string;
  a: string;
  cta?: { label: string; href: string };
};

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [value, setValue] = useState<string[]>(["item-0"]);

  useEffect(() => {
    const HASH_TO_INDEX: Record<string, number> = {
      "#faq-mobile": 4,
    };
    const sync = () => {
      const target = HASH_TO_INDEX[window.location.hash];
      if (typeof target === "number" && target < items.length) {
        setValue([`item-${target}`]);
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [items.length]);

  return (
    <GlassAccordion
      variant="tiles"
      tempo="quick"
      value={value}
      onValueChange={setValue}
      className="w-full"
    >
      {items.map((it, i) => (
        <GlassAccordionItem key={i} value={`item-${i}`}>
          <GlassAccordionTrigger className="text-[16px] font-medium tracking-[-0.012em]">
            {it.q}
          </GlassAccordionTrigger>
          <GlassAccordionContent className="text-[14.5px] leading-[1.65] whitespace-pre-line">
            <p>{it.a}</p>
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
