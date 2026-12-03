"use client";

import { useState } from "react";

type FilterKey = "all" | "#url" | "#color" | "@mac" | "/file";

type Entry = {
  id: string;
  tag: string;
  device: string;
  type: "/text" | "/url" | "/file";
  title: string;
  meta: string;
  swatch?: string;
  preview?: string;
};

const ENTRIES: Entry[] = [
  {
    id: "1",
    tag: "#url",
    device: "@mac",
    type: "/url",
    title: "github.com/UniClipboard/UniClipboard",
    meta: "Unic — Native Go clipboard workspace",
    preview: "LINK CARD · AUTO-TAGGED",
  },
  {
    id: "2",
    tag: "#color",
    device: "@mac",
    type: "/text",
    title: "#1A1A18",
    meta: "rgb(26, 26, 24) · Playdate Ink",
    swatch: "#1A1A18",
  },
  {
    id: "3",
    tag: "#uuid",
    device: "@linux",
    type: "/text",
    title: "550e8400-e29b-41d4-a716-446655440000",
    meta: "UUID v4 · 2m ago",
  },
  {
    id: "4",
    tag: "#folder",
    device: "@win",
    type: "/file",
    title: "./release-assets/ (14 files)",
    meta: "Folder · 18.4 MB · 5m ago",
  },
];

const FILTERS: FilterKey[] = ["all", "#url", "#color", "@mac", "/file"];

export function QuickPanelShowcase() {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [selectedId, setSelectedId] = useState<string>("1");

  const visible = ENTRIES.filter((e) => {
    if (filter === "all") return true;
    if (filter.startsWith("#")) return e.tag === filter;
    if (filter.startsWith("@")) return e.device === filter;
    return e.type === filter;
  });

  const activeEntry =
    visible.find((e) => e.id === selectedId) ?? visible[0] ?? ENTRIES[0];

  return (
    <div className="flex h-full w-full flex-col justify-between gap-2 p-3 sm:p-4">
      <div className="pixel-box-soft bg-background flex flex-1 flex-col overflow-hidden">
        {/* Search bar */}
        <div className="border-border flex items-center justify-between gap-2 border-b border-dashed px-2.5 py-2">
          <div className="flex min-w-0 items-center gap-1.5 text-[11px]">
            <span className="font-pixel text-muted2">&gt;</span>
            <span className="text-foreground truncate">
              {filter === "all" ? "search #tag @device /type..." : filter}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Kbd>⌘</Kbd>
            <Kbd>⌃</Kbd>
            <Kbd>V</Kbd>
          </div>
        </div>

        {/* Interactive filter chips */}
        <div className="border-border bg-bg2/60 flex flex-wrap items-center gap-1 border-b border-dashed px-2.5 py-1.5">
          {FILTERS.map((f) => {
            const active = f === filter;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={
                  active
                    ? "bg-foreground text-background font-pixel cursor-pointer px-1.5 py-0.5 text-[9px] tracking-[0.04em]"
                    : "bg-background text-muted-foreground hover:text-foreground border-border font-pixel cursor-pointer border px-1.5 py-0.5 text-[9px] tracking-[0.04em]"
                }
              >
                {f === "all" ? "ALL" : f}
              </button>
            );
          })}
        </div>

        {/* Entry list */}
        <div className="flex flex-1 flex-col divide-y divide-dashed divide-[var(--border)] overflow-hidden">
          {visible.map((entry) => {
            const isSelected = entry.id === activeEntry.id;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => setSelectedId(entry.id)}
                className={
                  isSelected
                    ? "bg-bg2 flex w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-2 text-start"
                    : "hover:bg-bg2/50 flex w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-2 text-start"
                }
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={
                      isSelected
                        ? "bg-foreground inline-block h-3.5 w-1 shrink-0"
                        : "inline-block h-3.5 w-1 shrink-0 bg-transparent"
                    }
                  />
                  {entry.swatch && (
                    <span
                      className="border-foreground inline-block size-3 shrink-0 border"
                      style={{ background: entry.swatch }}
                    />
                  )}
                  <div className="min-w-0">
                    <div className="text-foreground truncate text-[11px]">
                      {entry.title}
                    </div>
                    <div className="text-muted2 truncate text-[9.5px]">
                      {entry.meta}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <span className="border-border bg-background text-muted-foreground font-pixel border px-1 py-px text-[8px]">
                    {entry.tag}
                  </span>
                  <span className="text-muted2 font-pixel hidden text-[8px] sm:inline">
                    {entry.device}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom paste shortcuts */}
        <div className="border-border bg-bg2/60 text-muted-foreground font-pixel flex items-center justify-between border-t border-dashed px-2.5 py-1.5 text-[8.5px]">
          <span>ENTER · PASTE</span>
          <span>SHIFT+ENTER · PLAIN TEXT</span>
        </div>
      </div>
    </div>
  );
}

function Kbd({ children }: { children: string }) {
  return (
    <span className="border-border bg-bg2 text-foreground font-pixel border px-1 py-px text-[8.5px]">
      {children}
    </span>
  );
}
