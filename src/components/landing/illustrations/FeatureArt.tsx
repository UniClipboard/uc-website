"use client";

import Image from "next/image";
import { type ReactNode, useEffect, useRef, useState } from "react";

import styles from "./ProductScene.module.css";

type FeatureArtProps = {
  scene: string;
  poster: string;
  gif: string;
  children: ReactNode;
};

export function FeatureArt({ scene, poster, gif, children }: FeatureArtProps) {
  const frame = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [motion, setMotion] = useState<"poster" | "play" | "still">("poster");

  useEffect(() => {
    const element = frame.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const preload = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          preload.disconnect();
        }
      },
      { rootMargin: "160px" },
    );
    // GIFs start on load. Keep partially visible scenes on their poster until
    // most of the action is visible, then stay mounted on the final frame.
    const play = new IntersectionObserver(
      ([entry]) => {
        const shortViewport =
          window.innerHeight < entry.boundingClientRect.height;
        if (entry.intersectionRatio >= (shortViewport ? 0.4 : 0.8)) {
          setMotion("play");
          play.disconnect();
        }
      },
      { threshold: [0.4, 0.8] },
    );

    function updateMotion() {
      if (reduced.matches) {
        play.disconnect();
        setMotion("still");
      } else {
        setMotion("poster");
        play.observe(element);
      }
    }

    preload.observe(element);
    updateMotion();
    reduced.addEventListener("change", updateMotion);
    return () => {
      preload.disconnect();
      play.disconnect();
      reduced.removeEventListener("change", updateMotion);
    };
  }, []);

  return (
    <div
      ref={frame}
      className={styles.frame}
      data-scene={scene}
      aria-hidden
      dir="ltr"
    >
      {!near ? (
        <noscript>{children}</noscript>
      ) : motion === "still" ? (
        children
      ) : (
        <Image
          alt=""
          fill
          unoptimized
          src={motion === "play" ? gif : poster}
          onError={() => setMotion("still")}
        />
      )}
    </div>
  );
}
