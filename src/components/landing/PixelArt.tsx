type PixelIconProps = {
  size?: number;
  className?: string;
};

/** Hand-crafted 1-bit pixel-art glyphs matching the UniClipboard pixel-cat grid. */

export function PixelPlay({ size = 12, className }: PixelIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 10 10"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden
      className={className}
    >
      <rect x="2" y="1" width="2" height="8" />
      <rect x="4" y="2" width="2" height="6" />
      <rect x="6" y="3" width="2" height="4" />
      <rect x="8" y="4" width="1" height="2" />
    </svg>
  );
}

export function PixelCheck({ size = 12, className }: PixelIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden
      className={className}
    >
      <rect x="1" y="6" width="2" height="2" />
      <rect x="3" y="8" width="2" height="2" />
      <rect x="5" y="6" width="2" height="2" />
      <rect x="7" y="4" width="2" height="2" />
      <rect x="9" y="2" width="2" height="2" />
    </svg>
  );
}

export function PixelCross({ size = 12, className }: PixelIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden
      className={className}
    >
      <rect x="2" y="2" width="2" height="2" />
      <rect x="4" y="4" width="2" height="2" />
      <rect x="6" y="6" width="2" height="2" />
      <rect x="8" y="8" width="2" height="2" />
      <rect x="8" y="2" width="2" height="2" />
      <rect x="6" y="4" width="2" height="2" />
      <rect x="4" y="6" width="2" height="2" />
      <rect x="2" y="8" width="2" height="2" />
    </svg>
  );
}

export function PixelMinus({ size = 12, className }: PixelIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden
      className={className}
    >
      <rect x="2" y="5" width="8" height="2" />
    </svg>
  );
}

export function PixelArrowRight({ size = 14, className }: PixelIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden
      className={className}
    >
      <rect x="1" y="5" width="8" height="2" />
      <rect x="7" y="3" width="2" height="2" />
      <rect x="9" y="5" width="2" height="2" />
      <rect x="7" y="7" width="2" height="2" />
      <rect x="5" y="1" width="2" height="2" />
      <rect x="5" y="9" width="2" height="2" />
    </svg>
  );
}

export function PixelArrowUpRight({ size = 14, className }: PixelIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden
      className={className}
    >
      <rect x="4" y="2" width="6" height="2" />
      <rect x="8" y="2" width="2" height="6" />
      <rect x="6" y="4" width="2" height="2" />
      <rect x="4" y="6" width="2" height="2" />
      <rect x="2" y="8" width="2" height="2" />
    </svg>
  );
}

export function PixelDownload({ size = 14, className }: PixelIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden
      className={className}
    >
      <rect x="5" y="1" width="2" height="6" />
      <rect x="3" y="5" width="2" height="2" />
      <rect x="7" y="5" width="2" height="2" />
      <rect x="5" y="7" width="2" height="2" />
      <rect x="1" y="10" width="10" height="2" />
    </svg>
  );
}

export function PixelStar({ size = 12, className }: PixelIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 11 11"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden
      className={className}
    >
      <rect x="5" y="0" width="1" height="3" />
      <rect x="4" y="2" width="3" height="2" />
      <rect x="0" y="4" width="11" height="2" />
      <rect x="2" y="6" width="7" height="2" />
      <rect x="2" y="8" width="2" height="2" />
      <rect x="7" y="8" width="2" height="2" />
      <rect x="1" y="9" width="2" height="2" />
      <rect x="8" y="9" width="2" height="2" />
    </svg>
  );
}

export function PixelLock({ size = 12, className }: PixelIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden
      className={className}
    >
      <rect x="4" y="1" width="4" height="2" />
      <rect x="3" y="2" width="2" height="3" />
      <rect x="7" y="2" width="2" height="3" />
      <rect x="2" y="5" width="8" height="6" />
      <rect x="5" y="7" width="2" height="2" fill="var(--background)" />
    </svg>
  );
}

export function PixelSpark({ size = 12, className }: PixelIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 11 11"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden
      className={className}
    >
      <rect x="5" y="0" width="1" height="11" />
      <rect x="0" y="5" width="11" height="1" />
      <rect x="4" y="3" width="3" height="5" />
      <rect x="3" y="4" width="5" height="3" />
    </svg>
  );
}
