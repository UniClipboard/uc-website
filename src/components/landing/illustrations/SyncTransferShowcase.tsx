"use client";

import { CheckCircle2, Laptop, Lock, Server, Smartphone } from "lucide-react";
import { useState } from "react";

import { GlassTabs } from "@/components/liquid-glass";

type Mode = "paired" | "pickup";

const MODE_OPTIONS = [
  { value: "paired" as const, label: "Paired Sync" },
  { value: "pickup" as const, label: "6-Digit Pickup" },
];

const DEVICES = [
  {
    name: "MacBook Pro",
    role: "Sender",
    payload: "./photos/ (12)",
    Icon: Laptop,
    active: true,
  },
  {
    name: "iPhone 16",
    role: "P2P · 9ms",
    payload: "Synced",
    Icon: Smartphone,
    active: false,
  },
  {
    name: "Linux Box",
    role: "Relay opt-in",
    payload: "Queued",
    Icon: Server,
    active: false,
  },
] as const;

export function SyncTransferShowcase() {
  const [mode, setMode] = useState<Mode>("paired");

  return (
    <div className="flex h-full w-full flex-col justify-between gap-3.5 p-4 sm:p-5">
      {/* Liquid Glass mode switcher */}
      <div className="flex items-center justify-between gap-2">
        <GlassTabs
          aria-label="Sync mode"
          size="sm"
          value={mode}
          onValueChange={setMode}
          options={MODE_OPTIONS}
        />
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400">
          <Lock className="size-3" />
          E2E
        </span>
      </div>

      {mode === "paired" ? (
        <div className="flex flex-1 flex-col justify-between gap-3">
          {/* Devices row */}
          <div className="grid flex-1 grid-cols-3 gap-2.5">
            {DEVICES.map(({ name, role, payload, Icon, active }) => (
              <div
                key={name}
                className="flex flex-col justify-between rounded-[18px] border border-black/[0.07] bg-white/90 p-3 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.1)] backdrop-blur-md dark:border-white/[0.1] dark:bg-[#1c1c1e]/90"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={
                      active
                        ? "inline-flex size-7 items-center justify-center rounded-xl bg-[#0071e3]/12 text-[#0071e3] dark:bg-[#2997ff]/18 dark:text-[#2997ff]"
                        : "inline-flex size-7 items-center justify-center rounded-xl bg-black/[0.05] text-[#6e6e73] dark:bg-white/[0.08] dark:text-[#a1a1a6]"
                    }
                  >
                    <Icon className="size-3.5" />
                  </span>
                  <span
                    className={
                      active
                        ? "size-2 rounded-full bg-[#0071e3] dark:bg-[#2997ff]"
                        : "size-2 rounded-full bg-emerald-500"
                    }
                  />
                </div>
                <div className="mt-3">
                  <div className="truncate text-[11.5px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                    {name}
                  </div>
                  <div className="mt-0.5 truncate text-[10.5px] text-[#6e6e73] dark:text-[#a1a1a6]">
                    {payload}
                  </div>
                  <div className="mt-1 text-[9.5px] font-medium text-[#86868b]">
                    {role}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Fingerprint verification bar */}
          <div className="flex items-center justify-between rounded-[14px] border border-black/[0.07] bg-white/85 px-3.5 py-2 text-[11px] backdrop-blur-md dark:border-white/[0.1] dark:bg-[#1c1c1e]/85">
            <span className="font-mono text-[10.5px] text-[#6e6e73] dark:text-[#a1a1a6]">
              Fingerprint · 9F4A C201 88E3
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="size-3.5" />
              Verified
            </span>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3.5 rounded-[20px] border border-black/[0.07] bg-white/90 p-5 text-center shadow-[0_12px_32px_-12px_rgba(0,0,0,0.1)] backdrop-blur-xl dark:border-white/[0.1] dark:bg-[#1c1c1e]/90">
          <div className="text-[11px] font-medium tracking-[0.04em] text-[#86868b] uppercase">
            No pairing · No device record
          </div>
          {/* 6-digit pickup code */}
          <div className="flex items-center gap-2">
            {["4", "8", "2", "9", "1", "3"].map((digit, i) => (
              <span
                key={i}
                className="inline-flex size-9 items-center justify-center rounded-[12px] border border-black/[0.08] bg-[#f5f5f7] text-[18px] font-semibold tracking-tight text-[#1d1d1f] tabular-nums shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] sm:size-10 sm:text-[20px] dark:border-white/[0.12] dark:bg-white/[0.08] dark:text-[#f5f5f7] dark:shadow-none"
              >
                {digit}
              </span>
            ))}
          </div>
          <div className="rounded-full border border-black/[0.07] bg-black/[0.03] px-3 py-1 font-mono text-[10.5px] text-[#6e6e73] dark:border-white/[0.1] dark:bg-white/[0.05] dark:text-[#a1a1a6]">
            $ unic recv 482913 · try.uniclipboard.app
          </div>
        </div>
      )}
    </div>
  );
}
