"use client";

import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export type FaqItem = {
  q: string;
  a: string;
  cta?: { label: string; href: string };
};

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState(0);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const innerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [panelHeights, setPanelHeights] = useState<number[]>([]);
  const [minHeight, setMinHeight] = useState<number | undefined>(undefined);

  useEffect(() => {
    const measure = () => {
      const heights = innerRefs.current.map((el) => el?.offsetHeight ?? 0);
      const buttonsTotal = buttonRefs.current.reduce(
        (sum, el) => sum + (el?.offsetHeight ?? 0),
        0,
      );
      const panelsMax = heights.length ? Math.max(...heights) : 0;
      setPanelHeights(heights);
      if (buttonsTotal > 0) setMinHeight(buttonsTotal + panelsMax);
    };
    measure();
    const ro = new ResizeObserver(measure);
    for (const el of innerRefs.current) if (el) ro.observe(el);
    for (const el of buttonRefs.current) if (el) ro.observe(el);
    return () => ro.disconnect();
  }, [items]);

  useEffect(() => {
    const HASH_TO_INDEX: Record<string, number> = {
      "#faq-mobile": 4,
    };
    const sync = () => {
      const target = HASH_TO_INDEX[window.location.hash];
      if (typeof target === "number" && target < items.length) {
        setOpen(target);
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [items.length]);

  return (
    <div className="pixel-card bg-card" style={{ minHeight }}>
      {items.map((it, i) => {
        const isOpen = open === i;
        const panelHeight = panelHeights[i] ?? 0;
        const measured = panelHeights.length === items.length;
        return (
          <div
            key={i}
            className={
              i < items.length - 1 ? "border-border border-b border-dashed" : ""
            }
          >
            <button
              ref={(el) => {
                buttonRefs.current[i] = el;
              }}
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? -1 : i)}
              className="text-foreground hover:bg-bg2 group flex w-full cursor-pointer items-center justify-between gap-4 bg-transparent px-5 py-4 text-start transition-none"
              style={{
                fontSize: 16,
                letterSpacing: "-0.005em",
              }}
            >
              <span className="flex items-center gap-3">
                <span
                  className={
                    isOpen
                      ? "bg-foreground text-background font-pixel inline-flex shrink-0 px-1.5 py-0.5 text-[10px] tracking-[0.04em]"
                      : "bg-bg2 text-muted-foreground font-pixel inline-flex shrink-0 px-1.5 py-0.5 text-[10px] tracking-[0.04em]"
                  }
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{it.q}</span>
              </span>
              <span
                className={
                  isOpen
                    ? "bg-foreground text-background font-pixel inline-flex size-6 shrink-0 items-center justify-center text-[12px] transition-none"
                    : "pixel-box-soft bg-background text-foreground group-hover:bg-bg2 font-pixel inline-flex size-6 shrink-0 items-center justify-center text-[12px] transition-none"
                }
              >
                {isOpen ? "-" : "+"}
              </span>
            </button>
            <div
              style={{
                height: isOpen ? (measured ? panelHeight : "auto") : 0,
                overflow: "hidden",
                transition: measured
                  ? "height .28s cubic-bezier(.2,.7,.3,1)"
                  : "none",
              }}
            >
              <div
                ref={(el) => {
                  innerRefs.current[i] = el;
                }}
                className="text-muted-foreground px-5 pt-1 pb-5"
                style={{
                  fontSize: 14.5,
                  lineHeight: 1.65,
                  whiteSpace: "pre-line",
                }}
              >
                <div className="border-foreground/40 border-s-2 ps-4">
                  {it.a}
                  {it.cta && (
                    <div>
                      <a
                        href={it.cta.href}
                        className="pixel-btn-secondary mt-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-semibold"
                      >
                        {it.cta.label}
                        <ArrowUpRight size={14} />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
