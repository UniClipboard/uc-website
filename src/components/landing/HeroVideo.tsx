"use client";

import Image from "next/image";
import { useState } from "react";

import { BrandLogo } from "./BrandLogo";
import { HeroVideoModal, type HeroVideoSource } from "./HeroVideoModal";
import { PixelPlay } from "./PixelArt";

type HeroVideoProps = {
  playLabel: string;
  videoLabel: string;
  openLabel: string;
  closeLabel: string;
  youtubeLabel: string;
  bilibiliLabel: string;
  fallbackHint: string;
  defaultSource: HeroVideoSource;
};

const VIDEO_SRC = "/video/demo.mp4";
const POSTER_SRC = "/video/demo-poster.jpg";

export function HeroVideo({
  playLabel,
  videoLabel,
  openLabel,
  closeLabel,
  youtubeLabel,
  bilibiliLabel,
  fallbackHint,
  defaultSource,
}: HeroVideoProps) {
  const [hover, setHover] = useState(false);
  const [open, setOpen] = useState(false);

  const openModal = () => setOpen(true);

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="relative w-full"
    >
      <div
        role="button"
        tabIndex={0}
        aria-label={openLabel}
        onClick={openModal}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openModal();
          }
        }}
        className="pixel-card bg-card relative w-full cursor-pointer transition-transform duration-100"
        style={{
          transform: hover ? "translateY(-2px)" : "translateY(0)",
        }}
      >
        {/* Playdate / handheld pixel window titlebar */}
        <div className="border-border bg-card text-foreground flex h-9 items-center gap-3 border-b-2 px-3">
          <div className="flex shrink-0 items-center gap-1.5" aria-hidden>
            <span className="bg-foreground/70 inline-block size-2" />
            <span className="bg-foreground/30 inline-block size-2" />
            <span className="bg-foreground/15 inline-block size-2" />
          </div>
          <div
            className="pixel-pinstripe h-2.5 flex-1 opacity-75"
            aria-hidden
          />
          <span className="font-pixel text-muted-foreground shrink-0 px-1.5 text-[10px] tracking-[0.14em] uppercase">
            DEMO.MP4
          </span>
          <div
            className="pixel-pinstripe h-2.5 flex-1 opacity-75"
            aria-hidden
          />
          <span className="text-foreground shrink-0" aria-hidden>
            <BrandLogo size={16} variant="glyph" blink />
          </span>
        </div>

        {/* 16:9 poster viewport */}
        <div
          className="relative w-full overflow-hidden bg-[#0A0A0A]"
          style={{ aspectRatio: "16 / 9" }}
        >
          <Image
            src={POSTER_SRC}
            alt=""
            aria-hidden
            fill
            priority
            fetchPriority="high"
            sizes="(min-width: 1080px) 1080px, (min-width: 768px) 90vw, 100vw"
            className="object-cover"
          />

          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
            style={{
              background:
                "radial-gradient(60% 70% at 50% 50%, rgba(0,0,0,0.14), rgba(0,0,0,0.34))",
            }}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openModal();
              }}
              aria-label={openLabel}
              className="pixel-btn-light pointer-events-auto inline-flex cursor-pointer items-center gap-3 ps-3.5 pe-5"
              style={{
                height: 46,
                fontSize: 14,
              }}
            >
              <span
                className="inline-flex h-[24px] w-[24px] items-center justify-center text-[#FAFAFA]"
                style={{ background: "#0A0A0A" }}
              >
                <PixelPlay size={12} />
              </span>
              {playLabel}
            </button>
          </div>
        </div>
      </div>

      <HeroVideoModal
        open={open}
        onClose={() => setOpen(false)}
        defaultSource={defaultSource}
        mp4Src={VIDEO_SRC}
        videoLabel={videoLabel}
        closeLabel={closeLabel}
        youtubeLabel={youtubeLabel}
        bilibiliLabel={bilibiliLabel}
        fallbackHint={fallbackHint}
      />
    </div>
  );
}
