"use client";

import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import Image from "next/image";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  HERO_FILM_CUTS,
  HERO_FILM_DURATION,
  HERO_FILMS,
  type HeroFilmLang,
} from "./hero-film-config";

export type HeroFilmLabels = {
  videoLabel: string;
  watch: string;
  replay: string;
  play: string;
  pause: string;
  duration: string;
  mute: string;
  unmute: string;
  fullscreen: string;
  exitFullscreen: string;
  chaptersLabel: string;
  prevShot: string;
  nextShot: string;
  filmLangLabel: string;
  playError: string;
};

type HeroFilmStageProps = {
  children: ReactNode;
  defaultLang: HeroFilmLang;
  labels: HeroFilmLabels;
};

type WebkitVideoElement = HTMLVideoElement & {
  webkitEnterFullscreen?: () => void;
};

const CHAPTER_COUNT = HERO_FILM_CUTS.length - 1;
const HUD_IDLE_MS = 2600;

function chapterIndexAt(time: number): number {
  for (let i = CHAPTER_COUNT - 1; i >= 0; i -= 1) {
    if (time >= HERO_FILM_CUTS[i]) return i;
  }
  return 0;
}

function formatClock(seconds: number): string {
  const clamped = Math.max(
    0,
    Math.min(HERO_FILM_DURATION, Math.floor(seconds)),
  );
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function HeroFilmStage({
  defaultLang,
  labels,
  children,
}: HeroFilmStageProps) {
  const [filmLang, setFilmLang] = useState<HeroFilmLang>(defaultLang);
  const [quality, setQuality] = useState<"1080p" | "4k">("1080p");
  const [started, setStarted] = useState(false);
  const [hasFrame, setHasFrame] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [hoveredChapter, setHoveredChapter] = useState<number | null>(null);
  const [hudActive, setHudActive] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [notice, setNotice] = useState("");

  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const revisionRef = useRef(0);
  const pendingRef = useRef<{ time: number; resume: boolean } | null>(null);
  const hudTimerRef = useRef<number | null>(null);

  const edition = HERO_FILMS[filmLang];
  const has4k = Boolean(edition.src4k);
  const videoSrc =
    quality === "4k" && edition.src4k ? edition.src4k : edition.src;

  const activeChapter = chapterIndexAt(currentTime);
  const displayChapter = hoveredChapter ?? activeChapter;

  const bumpHud = useCallback(() => {
    setHudActive(true);
    if (hudTimerRef.current !== null) {
      window.clearTimeout(hudTimerRef.current);
    }
    hudTimerRef.current = window.setTimeout(() => {
      setHudActive(false);
    }, HUD_IDLE_MS);
  }, []);

  useEffect(() => {
    return () => {
      if (hudTimerRef.current !== null) {
        window.clearTimeout(hudTimerRef.current);
      }
    };
  }, []);

  const startPlayback = useCallback(
    (fromTime?: number) => {
      const video = videoRef.current;
      if (!video) return;

      const rev = ++revisionRef.current;
      setStarted(true);
      setEnded(false);
      setNotice("");
      bumpHud();

      const begin = () => {
        if (revisionRef.current !== rev) return;
        if (typeof fromTime === "number") {
          video.currentTime = fromTime;
          setCurrentTime(fromTime);
        } else if (
          video.ended ||
          video.currentTime >= HERO_FILM_DURATION - 0.15
        ) {
          video.currentTime = 0;
          setCurrentTime(0);
        }
        pendingRef.current = null;
        video
          .play()
          .then(() => {
            if (revisionRef.current === rev) {
              setPlaying(true);
              setHasFrame(true);
            }
          })
          .catch((err: unknown) => {
            if (
              revisionRef.current === rev &&
              (!(err instanceof Error) || err.name !== "AbortError")
            ) {
              setPlaying(false);
              setNotice(labels.playError);
            }
          });
      };

      if (!video.getAttribute("src")) {
        video.src = videoSrc;
      }

      if (video.readyState >= 1) {
        begin();
      } else {
        pendingRef.current = {
          time: fromTime ?? video.currentTime,
          resume: true,
        };
        video.addEventListener("loadedmetadata", begin, { once: true });
        video.load();
      }
    },
    [bumpHud, labels.playError, videoSrc],
  );

  const togglePlayPause = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    bumpHud();
    if (!started || video.paused || video.ended) {
      startPlayback(ended ? 0 : undefined);
    } else {
      video.pause();
      setPlaying(false);
    }
  }, [bumpHud, ended, startPlayback, started]);

  const seekTo = useCallback(
    (time: number, resume: boolean) => {
      const video = videoRef.current;
      if (!video) return;

      const clamped = Math.max(0, Math.min(HERO_FILM_DURATION - 1 / 60, time));
      const rev = ++revisionRef.current;
      setStarted(true);
      setEnded(false);
      setNotice("");
      setCurrentTime(clamped);
      bumpHud();

      if (!video.getAttribute("src")) {
        video.src = videoSrc;
      }

      const applySeek = () => {
        if (revisionRef.current !== rev) return;
        video.currentTime = clamped;
        pendingRef.current = null;
        setHasFrame(true);
        if (resume) {
          video
            .play()
            .then(() => {
              if (revisionRef.current === rev) setPlaying(true);
            })
            .catch((err: unknown) => {
              if (
                revisionRef.current === rev &&
                (!(err instanceof Error) || err.name !== "AbortError")
              ) {
                setPlaying(false);
                setNotice(labels.playError);
              }
            });
        } else {
          video.pause();
          setPlaying(false);
        }
      };

      if (video.readyState >= 1) {
        applySeek();
      } else {
        pendingRef.current = { time: clamped, resume };
        video.addEventListener("loadedmetadata", applySeek, { once: true });
        video.load();
      }
    },
    [bumpHud, labels.playError, videoSrc],
  );

  const jumpChapter = useCallback(
    (index: number) => {
      const clampedIndex = Math.max(0, Math.min(CHAPTER_COUNT - 1, index));
      const shouldResume = !started || playing || ended;
      seekTo(HERO_FILM_CUTS[clampedIndex], shouldResume);
    },
    [ended, playing, seekTo, started],
  );

  const switchMediaSource = useCallback(
    (nextSrc: string) => {
      const video = videoRef.current;
      if (!video || !started) return;

      setNotice("");
      const targetTime = pendingRef.current?.time ?? video.currentTime;
      const shouldResume =
        pendingRef.current?.resume ?? (!video.paused && !video.ended);
      const rev = ++revisionRef.current;

      video.pause();
      video.src = nextSrc;
      pendingRef.current = { time: targetTime, resume: shouldResume };

      const restore = () => {
        if (revisionRef.current !== rev) return;
        const safeTime = Math.max(
          0,
          Math.min(HERO_FILM_DURATION - 1 / 60, targetTime),
        );
        video.currentTime = safeTime;
        setCurrentTime(safeTime);
        pendingRef.current = null;
        setHasFrame(true);
        if (shouldResume) {
          video
            .play()
            .then(() => {
              if (revisionRef.current === rev) setPlaying(true);
            })
            .catch(() => {
              if (revisionRef.current === rev) setPlaying(false);
            });
        }
      };

      video.addEventListener("loadedmetadata", restore, { once: true });
      video.load();
    },
    [started],
  );

  const switchFilmLang = useCallback(
    (nextLang: HeroFilmLang) => {
      if (nextLang === filmLang) return;
      bumpHud();
      setFilmLang(nextLang);
      const nextEdition = HERO_FILMS[nextLang];
      const nextSrc =
        quality === "4k" && nextEdition.src4k
          ? nextEdition.src4k
          : nextEdition.src;
      switchMediaSource(nextSrc);
    },
    [bumpHud, filmLang, quality, switchMediaSource],
  );

  const toggleQuality = useCallback(() => {
    if (!edition.src4k) return;
    bumpHud();
    const nextQuality = quality === "4k" ? "1080p" : "4k";
    setQuality(nextQuality);
    switchMediaSource(nextQuality === "4k" ? edition.src4k : edition.src);
  }, [bumpHud, edition.src, edition.src4k, quality, switchMediaSource]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    const nextMuted = !muted;
    setMuted(nextMuted);
    bumpHud();
    if (video) video.muted = nextMuted;
  }, [bumpHud, muted]);

  const toggleFullscreen = useCallback(() => {
    const stage = stageRef.current;
    const video = videoRef.current as WebkitVideoElement | null;
    if (!stage) return;
    bumpHud();

    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
      return;
    }

    if (stage.requestFullscreen) {
      stage.requestFullscreen().catch(() => {
        video?.webkitEnterFullscreen?.();
      });
    } else if (video?.webkitEnterFullscreen) {
      video.webkitEnterFullscreen();
    }
  }, [bumpHud]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    const tick = () => {
      const video = videoRef.current;
      if (video && !pendingRef.current) {
        setCurrentTime(video.currentTime);
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [playing]);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const stage = stageRef.current;
      const target = event.target instanceof HTMLElement ? event.target : null;
      const insideStage = Boolean(stage && target && stage.contains(target));
      if (!insideStage && !playing) return;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        jumpChapter(activeChapter - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        jumpChapter(activeChapter + 1);
      } else if (event.key === "m" || event.key === "M") {
        event.preventDefault();
        toggleMute();
      } else if (event.key === "f" || event.key === "F") {
        event.preventDefault();
        toggleFullscreen();
      } else if (
        event.code === "Space" &&
        (!target || !target.closest("button,a"))
      ) {
        event.preventDefault();
        togglePlayPause();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [
    activeChapter,
    jumpChapter,
    playing,
    toggleFullscreen,
    toggleMute,
    togglePlayPause,
  ]);

  const showHud =
    started && (!playing || hudActive || hoveredChapter !== null || ended);

  const actions = (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:mt-[clamp(24px,calc(6svh-18px),36px)] sm:gap-x-7">
      {children}
      <button
        type="button"
        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg text-[15px] font-semibold text-[var(--apple-blue)] underline-offset-4 hover:underline"
        onClick={() => {
          const stage = stageRef.current;
          if (
            stage &&
            stage.getBoundingClientRect().bottom > window.innerHeight
          ) {
            stage.scrollIntoView({ block: "center" });
          }
          togglePlayPause();
        }}
      >
        {playing ? (
          <Pause aria-hidden className="size-4 fill-current" />
        ) : (
          <Play aria-hidden className="size-4 fill-current" />
        )}
        {playing
          ? labels.pause
          : ended
            ? labels.replay
            : started
              ? labels.play
              : labels.watch}
        <span
          className="text-sm font-medium text-[var(--apple-ink-secondary)] tabular-nums"
          dir="ltr"
        >
          {labels.duration}
        </span>
      </button>
    </div>
  );

  const film = (
    <div className="relative mt-8 sm:mt-[clamp(32px,calc(12svh-52px),56px)]">
      {/* Soft twilight glow harmonizing the dark cinema viewport with light and dark canvases */}
      <div
        aria-hidden
        className="hero-cinema-halo pointer-events-none absolute -inset-x-8 -top-6 -bottom-8 -z-10"
      />

      {/* Signature translucent hardware bezel */}
      <div
        ref={stageRef}
        role="region"
        aria-label={labels.videoLabel}
        onFocus={bumpHud}
        onMouseMove={started ? bumpHud : undefined}
        onMouseLeave={
          started && playing
            ? () => {
                setHoveredChapter(null);
                setHudActive(false);
              }
            : undefined
        }
        className="relative overflow-hidden rounded-[22px] border border-black/[0.08] bg-white/75 p-1.5 shadow-[0_26px_76px_-26px_rgba(15,23,42,0.28),0_2px_10px_rgba(15,23,42,0.05)] backdrop-blur-xl sm:rounded-[30px] sm:p-2 dark:border-white/[0.12] dark:bg-white/[0.05] dark:shadow-[0_34px_96px_-24px_rgba(0,0,0,0.88)] [&:fullscreen]:flex [&:fullscreen]:items-center [&:fullscreen]:justify-center [&:fullscreen]:rounded-none [&:fullscreen]:border-0 [&:fullscreen]:bg-[#060811] [&:fullscreen]:p-0"
      >
        {/* Pure 16:9 Cinema Viewport — zero clunky bar bolted underneath */}
        <div className="relative aspect-video w-full overflow-hidden rounded-[16px] bg-[#0e1222] ring-1 ring-black/[0.08] sm:rounded-[22px] dark:ring-white/[0.08]">
          {/* SSR-visible high-priority WebP cover (pixel-locked to frame 0 of the film) */}
          <Image
            src={edition.poster}
            alt={labels.videoLabel}
            fill
            priority
            fetchPriority="high"
            quality={92}
            sizes="(min-width: 1088px) 942px, (min-width: 1024px) calc(100vw - 146px), (min-width: 768px) calc(100vw - 114px), (min-width: 640px) calc(100vw - 66px), calc(100vw - 62px)"
            className={`object-cover transition-opacity duration-300 ${
              started && hasFrame ? "opacity-0" : "opacity-100"
            }`}
          />

          {/* 1080p60 film — fetches zero bytes until user clicks Play */}
          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
          <video
            ref={videoRef}
            playsInline
            muted={muted}
            preload="none"
            aria-label={labels.videoLabel}
            onClick={togglePlayPause}
            onDoubleClick={toggleFullscreen}
            onError={() => {
              pendingRef.current = null;
              setHasFrame(false);
              setPlaying(false);
              setNotice(labels.playError);
            }}
            onLoadedData={() => setHasFrame(true)}
            onPlay={() => {
              setPlaying(true);
              setEnded(false);
            }}
            onPause={() => {
              setPlaying(false);
              setHudActive(true);
            }}
            onTimeUpdate={(event) => {
              if (!pendingRef.current) {
                setCurrentTime(event.currentTarget.currentTime);
              }
            }}
            onEnded={() => {
              setPlaying(false);
              setEnded(true);
              setHudActive(true);
              setCurrentTime(HERO_FILM_DURATION);
            }}
            className={`absolute inset-0 block size-full cursor-pointer object-contain transition-opacity duration-200 ${
              started && hasFrame
                ? "opacity-100"
                : "pointer-events-none opacity-0"
            }`}
          />

          {/* Discreet top-right film language toggle (ZH / EN) */}
          <div
            className={`pointer-events-none absolute end-2.5 top-2.5 z-20 flex items-center gap-1.5 transition-opacity duration-300 sm:end-4 sm:top-4 ${
              started && playing && !showHud ? "opacity-0" : "opacity-100"
            }`}
          >
            <div
              role="group"
              aria-label={labels.filmLangLabel}
              className="pointer-events-auto inline-flex items-center rounded-full border border-white/15 bg-[#0b0f1d]/48 p-0.5 backdrop-blur-md"
            >
              {(["zh", "en"] as const).map((code) => {
                const active = filmLang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    lang={HERO_FILMS[code].htmlLang}
                    aria-pressed={active}
                    onClick={() => switchFilmLang(code)}
                    className={`cursor-pointer rounded-full px-2 py-0.5 text-[10.5px] font-medium transition-all sm:px-2.5 sm:py-1 sm:text-[11.5px] ${
                      active
                        ? "bg-white/95 font-semibold text-[#111626] shadow-xs"
                        : "text-white/75 hover:text-white"
                    }`}
                  >
                    {HERO_FILMS[code].label}
                  </button>
                );
              })}
            </div>
          </div>

          {!started && (
            <button
              type="button"
              onClick={() => startPlayback(0)}
              aria-label={labels.play}
              className="absolute inset-0 z-10 grid cursor-pointer place-items-center bg-black/0 opacity-0 transition-opacity hover:opacity-100 focus-visible:opacity-100"
            >
              <span className="grid size-14 place-items-center rounded-full bg-white/95 text-[#111626] shadow-lg">
                <Play aria-hidden className="ms-1 size-6 fill-current" />
              </span>
            </button>
          )}

          {/* Paused mid-film center button */}
          {started && !playing && !ended && (
            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={labels.play}
              className="absolute inset-0 z-10 grid cursor-pointer place-items-center bg-[#060914]/18 transition-colors hover:bg-[#060914]/26"
            >
              <span className="grid size-14 place-items-center rounded-full bg-[#fffaf3]/94 text-[#111626] shadow-[0_14px_40px_rgba(0,0,0,0.45)] backdrop-blur-md transition-transform duration-200 hover:scale-105 sm:size-16">
                <Play className="ms-1 size-6 fill-current sm:size-7" />
              </span>
            </button>
          )}

          {/* Ended state: holds on final Unic artwork with sleek Replay button above HUD */}
          {ended && (
            <div className="pointer-events-none absolute inset-x-0 bottom-16 z-20 flex justify-center sm:bottom-20">
              <button
                type="button"
                onClick={() => startPlayback(0)}
                className="pointer-events-auto inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#fffaf3]/95 px-4 py-2 text-[13px] font-semibold text-[#111626] shadow-[0_10px_30px_rgba(4,8,24,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#ffecd9] sm:px-5 sm:py-2.5 sm:text-[14px]"
              >
                <RotateCcw className="size-3.5 sm:size-4" />
                <span>{labels.replay}</span>
              </button>
            </div>
          )}

          {/* Auto-hiding internal frosted cinema HUD (8-chapter scrubber + transport controls) */}
          {started && (
            <div
              className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#060914]/88 via-[#060914]/60 to-transparent px-3 pt-8 pb-2.5 text-[#eef1f8] transition-opacity duration-300 sm:px-5 sm:pt-10 sm:pb-3.5 ${
                showHud ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              {/* 8-segment proportional chapter scrubber */}
              <div
                role="group"
                aria-label={labels.chaptersLabel}
                dir="ltr"
                onMouseLeave={() => setHoveredChapter(null)}
                className="flex items-center gap-1 sm:gap-1.5"
              >
                {edition.chapters.map((chapterTitle, index) => {
                  const start = HERO_FILM_CUTS[index];
                  const end = HERO_FILM_CUTS[index + 1];
                  const span = end - start;
                  const completion =
                    Math.max(0, Math.min(1, (currentTime - start) / span)) *
                    100;
                  const isCurrent = index === activeChapter;

                  return (
                    <button
                      key={start}
                      type="button"
                      style={{ flexGrow: span }}
                      title={chapterTitle}
                      aria-label={`${String(index + 1).padStart(2, "0")}/${String(CHAPTER_COUNT).padStart(2, "0")} ${chapterTitle}`}
                      aria-current={isCurrent ? "true" : undefined}
                      onMouseEnter={() => setHoveredChapter(index)}
                      onFocus={() => setHoveredChapter(index)}
                      onBlur={() => setHoveredChapter(null)}
                      onClick={() => jumpChapter(index)}
                      className="group/seg relative flex h-5 min-w-[6px] flex-1 cursor-pointer items-center"
                    >
                      <span
                        className={`relative block h-[3.5px] w-full overflow-hidden rounded-full transition-all duration-150 group-hover/seg:h-[5px] ${
                          isCurrent
                            ? "bg-white/40"
                            : "bg-white/22 group-hover/seg:bg-white/34"
                        }`}
                      >
                        <span
                          className="block h-full rounded-full bg-[#ffbe91]"
                          style={{ width: `${completion}%` }}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-1 flex items-center justify-between gap-2 sm:gap-4">
                <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2.5">
                  <button
                    type="button"
                    onClick={togglePlayPause}
                    aria-label={playing ? labels.pause : labels.play}
                    className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-white/[0.12] text-white backdrop-blur-md transition-colors hover:bg-white/[0.22]"
                  >
                    {playing ? (
                      <Pause className="size-3.5 fill-current" />
                    ) : (
                      <Play className="ms-0.5 size-3.5 fill-current" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={muted ? labels.unmute : labels.mute}
                    className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-white/80 transition-colors hover:bg-white/[0.12] hover:text-white"
                  >
                    {muted ? (
                      <VolumeX className="size-4" />
                    ) : (
                      <Volume2 className="size-4" />
                    )}
                  </button>

                  <div
                    className="flex min-w-0 items-baseline gap-2"
                    lang={edition.htmlLang}
                  >
                    <span className="shrink-0 font-mono text-[11.5px] font-medium text-[#ffc79f] tabular-nums sm:text-[12.5px]">
                      {String(displayChapter + 1).padStart(2, "0")} /{" "}
                      {String(CHAPTER_COUNT).padStart(2, "0")}
                    </span>
                    <span className="truncate text-[13px] font-medium text-white/95 sm:text-[14px]">
                      {edition.chapters[displayChapter]}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
                  <span
                    dir="ltr"
                    className="me-1.5 hidden font-mono text-[12px] text-white/65 tabular-nums sm:inline"
                  >
                    {formatClock(currentTime)} / {labels.duration}
                  </span>

                  <button
                    type="button"
                    onClick={() => jumpChapter(activeChapter - 1)}
                    aria-label={labels.prevShot}
                    className="hidden size-8 cursor-pointer place-items-center rounded-full text-white/80 transition-colors hover:bg-white/[0.12] hover:text-white sm:grid"
                  >
                    <ChevronLeft className="size-4 rtl:rotate-180" />
                  </button>

                  <button
                    type="button"
                    onClick={() => jumpChapter(activeChapter + 1)}
                    aria-label={labels.nextShot}
                    className="hidden size-8 cursor-pointer place-items-center rounded-full text-white/80 transition-colors hover:bg-white/[0.12] hover:text-white sm:grid"
                  >
                    <ChevronRight className="size-4 rtl:rotate-180" />
                  </button>

                  {has4k && (
                    <button
                      type="button"
                      onClick={toggleQuality}
                      aria-pressed={quality === "4k"}
                      aria-label="1080p / 4K"
                      className="me-0.5 cursor-pointer rounded-full border border-white/18 bg-white/[0.08] px-2 py-0.5 font-mono text-[11px] font-semibold text-white/80 transition-colors hover:bg-white/[0.16] hover:text-white aria-pressed:border-[#ffbd8f]/60 aria-pressed:bg-[#ffbd8f]/20 aria-pressed:text-[#ffd9be]"
                    >
                      {quality === "4k" ? "4K" : "1080p"}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    aria-label={
                      isFullscreen ? labels.exitFullscreen : labels.fullscreen
                    }
                    className="grid size-8 cursor-pointer place-items-center rounded-full text-white/80 transition-colors hover:bg-white/[0.12] hover:text-white"
                  >
                    {isFullscreen ? (
                      <Minimize2 className="size-3.5" />
                    ) : (
                      <Maximize2 className="size-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {notice && (
                <p
                  role="status"
                  className="mt-1.5 text-center text-[12px] text-[#ffd4b4]"
                >
                  {notice}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {actions}
      {film}
    </>
  );
}
