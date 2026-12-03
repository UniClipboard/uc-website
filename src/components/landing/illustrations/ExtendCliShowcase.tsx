"use client";

import { useState } from "react";

type PluginItem = {
  id: string;
  name: string;
  lang: "GO" | "LUA";
  desc: string;
  cmd: string;
};

const PLUGINS: PluginItem[] = [
  {
    id: "texttools",
    name: "texttools",
    lang: "LUA",
    desc: "Auto-tag emails · Strip styling · Format JSON",
    cmd: "$ unic action run texttools.format --latest",
  },
  {
    id: "sharelink",
    name: "share-link",
    lang: "GO",
    desc: "Turn copied image or file into instant share URL",
    cmd: "$ unic send -f ./screenshot.png  # → code: 482913",
  },
  {
    id: "folder-sync",
    name: "unic-cli",
    lang: "GO",
    desc: "Send folders over SSH, scripts & headless unicd",
    cmd: "$ unic send --to all -f ./photos",
  },
];

export function ExtendCliShowcase() {
  const [activeId, setActiveId] = useState<string>("texttools");
  const current = PLUGINS.find((p) => p.id === activeId) ?? PLUGINS[0];

  return (
    <div className="flex h-full w-full flex-col justify-between gap-2.5 p-3 sm:p-4">
      {/* One-click Go / Lua plugins list */}
      <div className="pixel-box-soft bg-background flex flex-1 flex-col divide-y divide-dashed divide-[var(--border)] overflow-hidden">
        <div className="bg-bg2/70 text-muted2 font-pixel flex items-center justify-between px-2.5 py-1.5 text-[8.5px] tracking-[0.1em] uppercase">
          <span>ACTIONS &amp; PLUGINS</span>
          <span>1-CLICK INSTALL</span>
        </div>
        {PLUGINS.map((p) => {
          const active = p.id === activeId;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setActiveId(p.id)}
              className={
                active
                  ? "bg-bg2 flex w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-2 text-start"
                  : "hover:bg-bg2/50 flex w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-2 text-start"
              }
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-foreground text-[11px]">{p.name}</span>
                  <span className="border-border bg-background text-muted-foreground font-pixel border px-1 py-px text-[8px]">
                    {p.lang}
                  </span>
                </div>
                <div className="text-muted2 truncate text-[9.5px]">
                  {p.desc}
                </div>
              </div>
              <span
                className={
                  active
                    ? "bg-foreground text-background font-pixel shrink-0 px-1.5 py-0.5 text-[8px]"
                    : "border-border text-muted2 font-pixel shrink-0 border px-1.5 py-0.5 text-[8px]"
                }
              >
                {active ? "ACTIVE" : "RUN"}
              </span>
            </button>
          );
        })}
      </div>

      {/* Live unic CLI command bar */}
      <div className="border-border bg-background flex flex-col gap-0.5 border border-dashed px-2.5 py-2">
        <div className="text-muted2 font-pixel flex items-center justify-between text-[8px] tracking-[0.1em] uppercase">
          <span>UNIC CLI · HEADLESS UNICD</span>
          <span>NPM I -G @UNICLIPBOARD/CLI</span>
        </div>
        <div className="text-foreground truncate text-[11px]">
          {current.cmd}
        </div>
      </div>
    </div>
  );
}
