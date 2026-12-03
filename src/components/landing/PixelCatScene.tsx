import { BrandLogo } from "./BrandLogo";

/**
 * Playdate-style 1-bit pixel-art mini scene:
 * A pixel laptop on the left and a pixel phone on the right, with a tiny
 * pixel clipboard packet hopping across while our blinking pixel-cat logo
 * anchors the center. Pure SVG + CSS `steps()` animation (SSR-safe, 0 JS).
 */
export function PixelCatScene() {
  return (
    <div
      aria-hidden
      className="text-foreground inline-flex items-end justify-center gap-3 select-none sm:gap-4"
    >
      {/* Left: 1-bit pixel laptop */}
      <svg
        width="44"
        height="34"
        viewBox="0 0 22 17"
        fill="currentColor"
        shapeRendering="crispEdges"
        className="shrink-0 opacity-85"
      >
        {/* Screen outer */}
        <rect x="3" y="1" width="16" height="1" />
        <rect x="2" y="2" width="1" height="10" />
        <rect x="19" y="2" width="1" height="10" />
        <rect x="3" y="12" width="16" height="1" />
        {/* Screen inner pixel lines */}
        <rect x="5" y="4" width="6" height="1" opacity="0.55" />
        <rect x="5" y="6" width="10" height="1" opacity="0.35" />
        <rect x="5" y="8" width="8" height="1" opacity="0.35" />
        {/* Laptop base */}
        <rect x="0" y="13" width="22" height="2" />
        <rect x="1" y="15" width="20" height="1" opacity="0.35" />
      </svg>

      {/* Center: hopping pixel packet + blinking pixel cat */}
      <div className="relative flex w-[132px] flex-col items-center justify-end pb-0.5">
        {/* Hopping pixel clipboard sprite */}
        <svg
          width="14"
          height="16"
          viewBox="0 0 7 8"
          fill="currentColor"
          shapeRendering="crispEdges"
          className="uc-pixel-hop absolute top-0 left-0"
        >
          <rect x="2" y="0" width="3" height="1" />
          <rect x="1" y="1" width="5" height="1" />
          <rect x="0" y="2" width="1" height="5" />
          <rect x="6" y="2" width="1" height="5" />
          <rect x="1" y="7" width="5" height="1" />
          <rect x="2" y="3" width="3" height="1" opacity="0.5" />
          <rect x="2" y="5" width="2" height="1" opacity="0.5" />
        </svg>

        {/* Pixel cat perched in center */}
        <div className="pixel-card bg-background mt-4 inline-flex p-1">
          <BrandLogo size={36} blink />
        </div>

        {/* Dotted 1-bit transfer baseline */}
        <div className="mt-2 flex items-center gap-1.5 opacity-35">
          <span className="bg-foreground inline-block size-1" />
          <span className="bg-foreground inline-block size-1" />
          <span className="bg-foreground inline-block size-1" />
          <span className="bg-foreground inline-block size-1" />
          <span className="bg-foreground inline-block size-1" />
          <span className="bg-foreground inline-block size-1" />
          <span className="bg-foreground inline-block size-1" />
          <span className="bg-foreground inline-block size-1" />
        </div>
      </div>

      {/* Right: 1-bit pixel handheld / phone */}
      <svg
        width="26"
        height="34"
        viewBox="0 0 13 17"
        fill="currentColor"
        shapeRendering="crispEdges"
        className="shrink-0 opacity-85"
      >
        <rect x="2" y="1" width="9" height="1" />
        <rect x="1" y="2" width="1" height="13" />
        <rect x="11" y="2" width="1" height="13" />
        <rect x="2" y="15" width="9" height="1" />
        {/* Tiny pixel speaker & screen */}
        <rect x="5" y="3" width="3" height="1" opacity="0.4" />
        <rect x="3" y="5" width="7" height="7" opacity="0.14" />
        {/* Tiny pixel check inside screen */}
        <rect x="4" y="8" width="1" height="1" />
        <rect x="5" y="9" width="1" height="1" />
        <rect x="6" y="8" width="1" height="1" />
        <rect x="7" y="7" width="1" height="1" />
        <rect x="8" y="6" width="1" height="1" />
        {/* Home pixel dot */}
        <rect x="6" y="13" width="1" height="1" opacity="0.55" />
      </svg>
    </div>
  );
}
