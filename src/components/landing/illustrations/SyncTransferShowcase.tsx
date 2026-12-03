"use client";

import { useState } from "react";

import { PixelCheck, PixelLock } from "../PixelArt";

type Mode = "paired" | "pickup";

export function SyncTransferShowcase() {
  const [mode, setMode] = useState<Mode>("paired");

  return (
    <div className="flex h-full w-full flex-col justify-between gap-2.5 p-3 sm:p-4">
      {/* Mode switcher */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMode("paired")}
            className={
              mode === "paired"
                ? "bg-foreground text-background font-pixel cursor-pointer px-2 py-1 text-[9px] tracking-[0.06em]"
                : "pixel-box-soft bg-background text-muted-foreground hover:text-foreground font-pixel cursor-pointer px-2 py-1 text-[9px] tracking-[0.06em]"
            }
          >
            PAIRED SYNC
          </button>
          <button
            type="button"
            onClick={() => setMode("pickup")}
            className={
              mode === "pickup"
                ? "bg-foreground text-background font-pixel cursor-pointer px-2 py-1 text-[9px] tracking-[0.06em]"
                : "pixel-box-soft bg-background text-muted-foreground hover:text-foreground font-pixel cursor-pointer px-2 py-1 text-[9px] tracking-[0.06em]"
            }
          >
            6-DIGIT PICKUP
          </button>
        </div>
        <span className="text-muted2 font-pixel inline-flex items-center gap-1 text-[8.5px]">
          <PixelLock size={9} />
          E2E
        </span>
      </div>

      {mode === "paired" ? (
        <div className="flex flex-1 flex-col justify-between gap-2.5">
          {/* Devices row */}
          <div className="grid flex-1 grid-cols-3 gap-2">
            {[
              { name: "macOS", role: "SENDER", payload: "./photos/ (12)" },
              { name: "iPhone", role: "P2P · 9ms", payload: "SYNCED ✓" },
              { name: "Linux", role: "RELAY OPT", payload: "QUEUED ✓" },
            ].map((d, idx) => (
              <div
                key={d.name}
                className="pixel-box-soft bg-background flex flex-col justify-between p-2"
              >
                <div className="border-border flex items-center justify-between border-b border-dashed pb-1">
                  <span className="font-pixel text-foreground text-[9px]">
                    {d.name}
                  </span>
                  <span
                    className={
                      idx === 0
                        ? "bg-foreground inline-block size-1.5"
                        : "bg-foreground/50 inline-block size-1.5"
                    }
                  />
                </div>
                <div className="my-2">
                  <div className="text-foreground truncate text-[10px]">
                    {d.payload}
                  </div>
                  <div className="text-muted2 font-pixel mt-0.5 text-[8px]">
                    {d.role}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Fingerprint verification bar */}
          <div className="border-border bg-background flex items-center justify-between border border-dashed px-2.5 py-1.5 text-[10px]">
            <span className="text-muted-foreground font-pixel text-[8.5px]">
              FINGERPRINT: 9F4A · C201 · 88E3
            </span>
            <span className="text-foreground font-pixel inline-flex items-center gap-1 text-[8.5px]">
              <PixelCheck size={9} />
              VERIFIED
            </span>
          </div>
        </div>
      ) : (
        <div className="pixel-box-soft bg-background flex flex-1 flex-col items-center justify-center gap-3 p-4 text-center">
          <div className="text-muted2 font-pixel text-[8.5px] tracking-[0.12em] uppercase">
            NO PAIRING · NO DEVICE RECORD
          </div>
          {/* 6-digit pickup code */}
          <div className="flex items-center gap-1.5">
            {["4", "8", "2", "9", "1", "3"].map((digit, i) => (
              <span
                key={i}
                className="pixel-box-soft bg-bg2 text-foreground font-pixel inline-flex size-8 items-center justify-center text-[15px] sm:size-9 sm:text-[17px]"
              >
                {digit}
              </span>
            ))}
          </div>
          <div className="border-border bg-bg2/60 text-muted-foreground border border-dashed px-2.5 py-1 text-[10px]">
            $ unic recv 482913 &nbsp;|&nbsp; try.uniclipboard.app
          </div>
        </div>
      )}
    </div>
  );
}
