"use client";

import { Check, Terminal } from "lucide-react";
import { useState } from "react";

type PluginItem = {
  id: string;
  name: string;
  lang: "Go" | "Lua";
  desc: string;
  cmd: string;
};

const PLUGINS: PluginItem[] = [
  {
    id: "texttools",
    name: "texttools",
    lang: "Lua",
    desc: "Auto-tag emails · Strip styling · Format JSON",
    cmd: "$ unic action run texttools.format --latest",
  },
  {
    id: "sharelink",
    name: "share-link",
    lang: "Go",
    desc: "Turn copied image or file into instant share URL",
    cmd: "$ unic send -f ./screenshot.png  # → 482913",
  },
  {
    id: "folder-sync",
    name: "unic-cli",
    lang: "Go",
    desc: "Send folders over SSH, scripts & headless unicd",
    cmd: "$ unic send --to all -f ./photos",
  },
];

export function ExtendCliShowcase() {
  const [activeId, setActiveId] = useState<string>("texttools");
  const current = PLUGINS.find((p) => p.id === activeId) ?? PLUGINS[0];

  return (
    <div className="flex h-full w-full flex-col justify-between gap-3 p-4 sm:p-5">
      {/* macOS-style plugin list */}
      <div className="flex flex-1 flex-col overflow-hidden rounded-[20px] border border-black/[0.08] bg-white/90 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.1)] backdrop-blur-xl dark:border-white/[0.12] dark:bg-[#1c1c1e]/90">
        <div className="flex items-center justify-between border-b border-black/[0.06] px-3.5 py-2 text-[10.5px] font-medium text-[#86868b] dark:border-white/[0.08]">
          <span>Actions &amp; Plugins</span>
          <span>1-Click Install</span>
        </div>
        <div className="flex flex-1 flex-col gap-0.5 p-2">
          {PLUGINS.map((p) => {
            const active = p.id === activeId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setActiveId(p.id)}
                className={
                  active
                    ? "flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-[12px] bg-[#0071e3]/10 px-3 py-2 text-start transition-colors dark:bg-[#2997ff]/18"
                    : "flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-[12px] px-3 py-2 text-start transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"
                }
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[12.5px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                      {p.name}
                    </span>
                    <span className="rounded-full bg-black/[0.05] px-2 py-0.5 text-[10px] font-medium text-[#6e6e73] dark:bg-white/[0.08] dark:text-[#a1a1a6]">
                      {p.lang}
                    </span>
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-[#6e6e73] dark:text-[#a1a1a6]">
                    {p.desc}
                  </div>
                </div>
                <span
                  className={
                    active
                      ? "inline-flex shrink-0 items-center gap-1 rounded-full bg-[#0071e3] px-2.5 py-0.5 text-[10px] font-semibold text-white dark:bg-[#2997ff]"
                      : "shrink-0 rounded-full border border-black/[0.08] px-2.5 py-0.5 text-[10px] font-medium text-[#6e6e73] dark:border-white/[0.12] dark:text-[#a1a1a6]"
                  }
                >
                  {active && <Check className="size-2.5" strokeWidth={2.5} />}
                  {active ? "Active" : "Run"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sleek macOS Terminal command bar */}
      <div className="flex items-center gap-2.5 rounded-[16px] border border-white/[0.08] bg-[#161618] px-3.5 py-2.5 text-white shadow-[0_10px_24px_-12px_rgba(0,0,0,0.45)]">
        <Terminal className="size-3.5 shrink-0 text-[#2997ff]" />
        <code className="truncate font-mono text-[11.5px] text-white/90">
          {current.cmd}
        </code>
      </div>
    </div>
  );
}
