import { Github } from "lucide-react";
import { useLocale } from "next-intl";

import { PixelLock, PixelSpark, PixelStar } from "./PixelArt";

type Props = {
  stars: number | null;
  labels: {
    starsSuffix: string;
    starsFallback: string;
    free: string;
    e2e: string;
  };
};

export function HeroTrustBar({ stars, labels }: Props) {
  const locale = useLocale();
  return (
    <div
      className="text-muted-foreground flex flex-wrap items-center justify-center gap-x-4 gap-y-2.5"
      style={{
        fontSize: 12,
        letterSpacing: "0.02em",
      }}
    >
      <a
        href="https://github.com/UniClipboard/UniClipboard"
        target="_blank"
        rel="noopener noreferrer"
        className="pixel-box-soft bg-card hover:bg-bg2 text-foreground inline-flex items-center gap-1.5 px-2.5 py-1 transition-none"
      >
        <Github className="size-[12px]" strokeWidth={1.8} />
        <PixelStar size={10} />
        <span className="font-pixel text-[10.5px]">
          {stars !== null
            ? new Intl.NumberFormat(locale, {
                notation: "compact",
                maximumFractionDigits: 1,
              }).format(stars)
            : labels.starsFallback}
        </span>
        <span className="text-muted2">{labels.starsSuffix}</span>
      </a>

      <span className="inline-flex items-center gap-1.5">
        <PixelSpark size={11} />
        <span>{labels.free}</span>
      </span>

      <span className="bg-muted2 inline-block size-1 shrink-0" aria-hidden />

      <span className="inline-flex items-center gap-1.5">
        <PixelLock size={11} />
        <span>{labels.e2e}</span>
      </span>
    </div>
  );
}
