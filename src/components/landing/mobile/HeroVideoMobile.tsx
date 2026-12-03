"use client";

import Image from "next/image";
import { useState } from "react";

import { HeroVideoModal, type HeroVideoSource } from "../HeroVideoModal";
import { PixelPlay } from "../PixelArt";

type Props = {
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

export function HeroVideoMobile({
  playLabel,
  videoLabel,
  openLabel,
  closeLabel,
  youtubeLabel,
  bilibiliLabel,
  fallbackHint,
  defaultSource,
}: Props) {
  const [open, setOpen] = useState(false);

  const openModal = () => setOpen(true);

  return (
    <div className="relative w-full">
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
        className="pixel-card relative w-full cursor-pointer overflow-hidden bg-[#0A0A0A]"
        style={{
          aspectRatio: "16 / 9",
        }}
      >
        <Image
          src={POSTER_SRC}
          alt=""
          aria-hidden
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover"
        />

        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          style={{
            background:
              "radial-gradient(60% 70% at 50% 50%, rgba(0,0,0,0.16), rgba(0,0,0,0.34))",
          }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openModal();
            }}
            aria-label={playLabel}
            className="pixel-btn-light pointer-events-auto inline-flex items-center justify-center"
            style={{
              width: 52,
              height: 52,
            }}
          >
            <PixelPlay size={16} />
          </button>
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
