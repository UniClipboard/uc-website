"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { GlassButton } from "@/components/liquid-glass";

import { HeroVideoModal, type HeroVideoSource } from "./HeroVideoModal";

type HeroVideoProps = {
  playLabel: string;
  videoLabel: string;
  openLabel: string;
  closeLabel: string;
  youtubeLabel: string;
  bilibiliLabel: string;
  fallbackHint: string;
  defaultSource: HeroVideoSource;
  darkSurface?: boolean;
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
  darkSurface = false,
}: HeroVideoProps) {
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
        className={
          darkSurface
            ? "group relative w-full cursor-pointer overflow-hidden rounded-[26px] border border-white/[0.12] bg-white/[0.05] p-2 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.75)] backdrop-blur-2xl transition-transform duration-300 ease-out hover:-translate-y-0.5"
            : "group relative w-full cursor-pointer overflow-hidden rounded-[28px] border border-black/[0.08] bg-white/80 p-2 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.18),0_2px_12px_rgba(0,0,0,0.05)] backdrop-blur-2xl transition-transform duration-300 ease-out hover:-translate-y-0.5 dark:border-white/[0.14] dark:bg-white/[0.06] dark:shadow-[0_32px_80px_-20px_rgba(0,0,0,0.65)]"
        }
      >
        {/* Minimal macOS window chrome */}
        <div className="flex h-9 items-center justify-between px-3.5">
          <div className="flex items-center gap-2" aria-hidden>
            <span className="size-2.5 rounded-full bg-[#ff5f57]/90" />
            <span className="size-2.5 rounded-full bg-[#febc2e]/90" />
            <span className="size-2.5 rounded-full bg-[#28c840]/90" />
          </div>
          <span
            className={
              darkSurface
                ? "text-[12px] font-medium tracking-[-0.01em] text-white/60"
                : "text-[12px] font-medium tracking-[-0.01em] text-[#6e6e73] dark:text-[#a1a1a6]"
            }
          >
            {videoLabel}
          </span>
          <span className="w-[46px]" aria-hidden />
        </div>

        {/* 16:9 poster viewport */}
        <div
          className="relative w-full overflow-hidden rounded-[20px] bg-[#0a0a0c]"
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
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015]"
          />

          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
            style={{
              background:
                "radial-gradient(60% 70% at 50% 50%, rgba(0,0,0,0.12), rgba(0,0,0,0.34))",
            }}
          >
            <div className="pointer-events-auto">
              <GlassButton
                material="clear"
                size="xl"
                tint={0.14}
                icon={<Play className="size-5 fill-current" />}
                iconPosition="start"
                aria-label={openLabel}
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
