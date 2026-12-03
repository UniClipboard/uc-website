type BrandLogoProps = {
  size?: number;
  variant?: "tile" | "glyph";
  inverted?: boolean;
  blink?: boolean;
  className?: string;
};

const CAT_PATH =
  "M313 274H425V336H482V397H537V460H717V397H772V336H829V274H941V590H1006V663H941V725H1067V785H941V843H1006V909H941V874H878V952H376V874H313V909H247V843H313V785H186V725H313V663H247V590H313ZM392 460H457V523H392ZM797 460H862V523H797ZM454 634H521V742H454ZM733 634H801V742H733ZM565 779H689V829H653V875H601V829H565Z";

/**
 * UniClipboard pixel-cat mark derived directly from `src/app/icon.svg`.
 * Uses `crispEdges` so the rectilinear silhouette stays razor-sharp at any scale.
 * Optional `blink` adds a stepped 1-bit blink animation on the cat's pixel eyes.
 */
export function BrandLogo({
  size = 28,
  variant = "tile",
  inverted = false,
  blink = false,
  className,
}: BrandLogoProps) {
  if (variant === "glyph") {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="160 220 934 780"
        aria-hidden
        shapeRendering="crispEdges"
        className={className}
      >
        <path fill="currentColor" fillRule="evenodd" d={CAT_PATH} />
        {blink && (
          <g className="uc-cat-eyelids" fill="currentColor">
            <rect x="454" y="634" width="67" height="78" />
            <rect x="733" y="634" width="68" height="78" />
          </g>
        )}
      </svg>
    );
  }

  const tileFill = inverted ? "var(--background)" : "var(--foreground)";
  const catFill = inverted ? "var(--foreground)" : "var(--background)";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 1254 1254"
      aria-hidden
      shapeRendering="crispEdges"
      className={className}
    >
      <rect width="1254" height="1254" fill={tileFill} />
      <path fill={catFill} fillRule="evenodd" d={CAT_PATH} />
      {blink && (
        <g className="uc-cat-eyelids" fill={catFill}>
          <rect x="454" y="634" width="67" height="78" />
          <rect x="733" y="634" width="68" height="78" />
        </g>
      )}
    </svg>
  );
}
