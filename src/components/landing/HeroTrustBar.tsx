import { Cpu, Github, Lock, Star } from "lucide-react";
import { useLocale } from "next-intl";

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
    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 text-[13px] text-[#6e6e73] dark:text-[#a1a1a6]">
      <a
        href="https://github.com/UniClipboard/UniClipboard"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white/75 px-3 py-1 font-medium text-[#1d1d1f] shadow-[0_1px_2px_rgba(0,0,0,0.04)] backdrop-blur-md transition-colors hover:bg-white dark:border-white/[0.12] dark:bg-white/[0.07] dark:text-[#f5f5f7] dark:hover:bg-white/[0.12]"
      >
        <Github className="size-3.5" strokeWidth={1.8} />
        <Star className="size-3 fill-amber-400 text-amber-400" />
        <span className="tabular-nums">
          {stars !== null
            ? new Intl.NumberFormat(locale, {
                notation: "compact",
                maximumFractionDigits: 1,
              }).format(stars)
            : labels.starsFallback}
        </span>
        <span className="text-[#86868b]">{labels.starsSuffix}</span>
      </a>

      <span className="inline-flex items-center gap-1.5">
        <Cpu className="size-3.5 text-[#0071e3] dark:text-[#2997ff]" />
        <span>{labels.free}</span>
      </span>

      <span
        className="hidden size-1 rounded-full bg-black/20 sm:inline-block dark:bg-white/25"
        aria-hidden
      />

      <span className="inline-flex items-center gap-1.5">
        <Lock className="size-3.5 text-[#0071e3] dark:text-[#2997ff]" />
        <span>{labels.e2e}</span>
      </span>
    </div>
  );
}
