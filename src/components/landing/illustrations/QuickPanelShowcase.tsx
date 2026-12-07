"use client";

import { Search } from "lucide-react";
import { useState } from "react";

import { GlassTabs } from "@/components/liquid-glass";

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
    preview: "Link Card",
  },
  {
    id: "2",
    tag: "#color",
    device: "@mac",
    type: "/text",
    title: "#0071E3",
    meta: "rgb(0, 113, 227) · System Blue",
    swatch: "#0071E3",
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

const FILTER_OPTIONS = [
  { value: "all" as const, label: "All" },
  { value: "#url" as const, label: "#url" },
  { value: "#color" as const, label: "#color" },
  { value: "@mac" as const, label: "@mac" },
  { value: "/file" as const, label: "/file" },
];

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
    <div className="flex h-full w-full flex-col justify-between gap-3 p-4 sm:p-5">
      <div className="flex flex-1 flex-col overflow-hidden rounded-[20px] border border-black/[0.08] bg-white/90 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.12)] backdrop-blur-xl dark:border-white/[0.12] dark:bg-[#1c1c1e]/90">
        {/* Spotlight-like search bar */}
        <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] px-3.5 py-2.5 dark:border-white/[0.08]">
          <div className="flex min-w-0 items-center gap-2 text-[12.5px]">
            <Search className="size-3.5 shrink-0 text-[#86868b]" />
            <span className="truncate text-[#1d1d1f] dark:text-[#f5f5f7]">
              {filter === "all" ? "Search #tag, @device, /type…" : filter}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Kbd>⌘</Kbd>
            <Kbd>⌃</Kbd>
            <Kbd>V</Kbd>
          </div>
        </div>

        {/* Liquid Glass travelling-lens filter tabs */}
        <div className="flex items-center overflow-x-auto border-b border-black/[0.06] bg-black/[0.015] px-3 py-2 dark:border-white/[0.08] dark:bg-white/[0.02]">
          <GlassTabs
            aria-label="Filter clipboard history"
            size="sm"
            value={filter}
            onValueChange={setFilter}
            options={FILTER_OPTIONS}
          />
        </div>

        {/* Entry list */}
        <div className="flex flex-1 flex-col gap-0.5 overflow-hidden p-2">
          {visible.map((entry) => {
            const isSelected = entry.id === activeEntry.id;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => setSelectedId(entry.id)}
                className={
                  isSelected
                    ? "flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-[12px] bg-[#0071e3]/10 px-3 py-2 text-start transition-colors dark:bg-[#2997ff]/18"
                    : "flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-[12px] px-3 py-2 text-start transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"
                }
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  {entry.swatch ? (
                    <span
                      aria-hidden
                      className="size-4 shrink-0 rounded-full ring-1 ring-black/10 dark:ring-white/20"
                      style={{ backgroundColor: entry.swatch }}
                    />
                  ) : null}
                  <div className="min-w-0">
                    <div className="truncate text-[12px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
                      {entry.title}
                    </div>
                    <div className="truncate text-[10.5px] text-[#6e6e73] dark:text-[#a1a1a6]">
                      {entry.meta}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <span className="rounded-full bg-black/[0.05] px-2 py-0.5 text-[10px] font-medium text-[#6e6e73] dark:bg-white/[0.08] dark:text-[#a1a1a6]">
                    {entry.tag}
                  </span>
                  <span className="rounded-full bg-black/[0.05] px-2 py-0.5 text-[10px] font-medium text-[#6e6e73] dark:bg-white/[0.08] dark:text-[#a1a1a6]">
                    {entry.device}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer action hints */}
        <div className="flex items-center justify-between border-t border-black/[0.06] bg-black/[0.02] px-3.5 py-2 text-[10.5px] text-[#6e6e73] dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-[#a1a1a6]">
          <span className="truncate">
            {activeEntry.preview ??
              `${activeEntry.tag} · ${activeEntry.device}`}
          </span>
          <div className="flex shrink-0 items-center gap-2.5">
            <span>↵ Paste</span>
            <span>⇧↵ Plain</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Kbd({ children }: { children: string }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-[6px] border border-black/[0.1] bg-black/[0.03] px-1 text-[10px] font-medium text-[#6e6e73] dark:border-white/[0.12] dark:bg-white/[0.07] dark:text-[#a1a1a6]">
      {children}
    </kbd>
  );
}
