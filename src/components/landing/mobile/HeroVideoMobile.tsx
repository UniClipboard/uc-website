"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { GlassButton } from "@/components/liquid-glass";

import { HeroVideoModal, type HeroVideoSource } from "../HeroVideoModal";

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
        className="relative w-full cursor-pointer overflow-hidden rounded-[22px] border border-black/[0.08] bg-[#0a0a0c] shadow-[0_18px_48px_-16px_rgba(0,0,0,0.28)] dark:border-white/[0.14]"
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
              "radial-gradient(60% 70% at 50% 50%, rgba(0,0,0,0.14), rgba(0,0,0,0.34))",
          }}
        >
          <div className="pointer-events-auto">
            <GlassButton
              material="clear"
              size="lg"
              tint={0.14}
              icon={<Play className="size-4 fill-current" />}
              iconPosition="start"
              aria-label={playLabel}
              onClick={(e) => {
                e.stopPropagation();
                openModal();
              }}
              className="text-white"
            >
              {playLabel}
            </GlassButton>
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
