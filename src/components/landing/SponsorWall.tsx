import { ArrowUp, ArrowUpRight, Plus, Sparkles, Users } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { AnimateIn } from "@/components/landing/AnimateIn";
import { GlassLinkButton } from "@/components/landing/GlassLinkButton";
import { Monogram } from "@/components/landing/Monogram";
import { type Sponsor, sponsorPrimaryCtaTarget } from "@/lib/sponsors";
import { getPublicSponsors } from "@/lib/sponsors-store";

/**
 * Danmaku sponsor wall.
 *
 * Sponsors float across the viewport as marquee rows (bilibili danmaku style,
 * scrolling left→right). The animation is pure CSS (`uc-marquee-track` in
 * globals.css) so this stays a static server render; hover/focus pauses the
 * row so pills remain clickable, and reduced-motion users see a static row.
 * No tier segmentation — gold sponsors are simply gilded in place, which keeps
 * the wall warm and egalitarian.
 */

/** Pills per half-track needed to guarantee the loop fills wide viewports. */
const MIN_ITEMS_PER_HALF = 10;
/** Rough seconds each pill contributes to one loop — sets a calm pace. */
const SECONDS_PER_ITEM = 3.2;

function SponsorAvatar({ sponsor, size }: { sponsor: Sponsor; size: number }) {
  if (sponsor.avatar) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={sponsor.avatar}
        alt=""
        className="flex-none rounded-full object-cover ring-1 ring-[var(--bento-border)]"
        style={{ width: size, height: size }}
        loading="lazy"
      />
    );
  }
  return (
    <Monogram
      name={sponsor.name}
      size={size}
      className="ring-1 ring-[var(--bento-border)]"
    />
  );
}

function Nameplate({
  sponsor,
  sinceLabel,
}: {
  sponsor: Sponsor;
  sinceLabel: string;
}) {
  const gold = sponsor.tier === "gold";
  const meta =
    sponsor.note ?? (sponsor.since ? `${sinceLabel} ${sponsor.since}` : null);

  const cls = [
    "flex flex-none items-center gap-3 rounded-full border py-2 pe-5 ps-2 transition-all",
    gold
      ? "border-amber-500/35 bg-gradient-to-r from-amber-500/[0.11] via-amber-400/[0.07] to-amber-500/[0.04] shadow-[0_2px_14px_-6px_rgba(217,155,58,0.35)] hover:border-amber-500/60"
      : "border-[var(--bento-border)] bg-[var(--bento-tile-muted)] shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-[var(--bento-border-hover)] hover:bg-[var(--bento-tile)]",
  ].join(" ");

  const inner = (
    <>
      <SponsorAvatar sponsor={sponsor} size={40} />
      <span className="flex flex-col text-start">
        <span className="flex items-center gap-1.5">
          <span
            className={
              gold
                ? "dark:uc-gild max-w-48 truncate text-[15px] font-semibold tracking-tight text-amber-700"
                : "max-w-48 truncate text-[15px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7]"
            }
          >
            {sponsor.name}
          </span>
          {gold && (
            <Sparkles
              className="size-3.5 flex-none text-amber-600/80 dark:text-amber-300/90"
              aria-hidden
            />
          )}
        </span>
        {meta && (
          <span className="mt-0.5 max-w-52 truncate text-xs text-[#6e6e73] dark:text-[#a1a1a6]">
            {meta}
          </span>
        )}
      </span>
    </>
  );

  return sponsor.url ? (
    <a
      href={sponsor.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={sponsor.name}
      className={cls}
    >
      {inner}
    </a>
  ) : (
    <div className={cls}>{inner}</div>
  );
}

/** Dashed "you could be next" pill floated along with the sponsors. */
function JoinPlate({
  href,
  external,
  label,
}: {
  href: string;
  external: boolean;
  label: string;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="flex flex-none items-center gap-2.5 rounded-full border border-dashed border-[var(--bento-border-hover)] bg-[var(--bento-tile-muted)]/60 py-2 ps-2.5 pe-5 text-[#6e6e73] transition-colors hover:border-[#0071e3]/50 hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:border-[#2997ff]/50 dark:hover:text-[#f5f5f7]"
    >
      <span className="inline-flex size-9 flex-none items-center justify-center rounded-full bg-[var(--bento-tile)] text-[#0071e3] shadow-xs dark:text-[#2997ff]">
        <Plus className="size-4" />
      </span>
      <span className="text-sm font-medium">{label}</span>
    </a>
  );
}

function MarqueeRow({
  children,
  copies,
  duration,
  delay,
}: {
  children: React.ReactNode;
  copies: number;
  duration: number;
  delay: number;
}) {
  // Two identical halves let the CSS loop slide exactly -50% seamlessly; each
  // half repeats the row enough times to outgrow the widest viewports.
  // Duplicated copies are aria-hidden AND inert so screen readers announce
  // each sponsor once and keyboard focus never lands on an off-screen clone.
  const half = (hidden: boolean) => (
    <div
      aria-hidden={hidden || undefined}
      inert={hidden || undefined}
      className="flex items-center gap-3 pe-3 md:gap-4 md:pe-4"
    >
      {Array.from({ length: copies }, (_, i) => {
        const dup = !hidden && i > 0;
        return (
          <div
            key={i}
            aria-hidden={dup || undefined}
            inert={dup || undefined}
            className="flex items-center gap-3 md:gap-4"
          >
            {children}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="uc-marquee-fade w-full overflow-hidden">
      <div
        className="uc-marquee-track"
        style={{
          animationDuration: `${duration}s`,
          animationDelay: `-${delay}s`,
        }}
      >
        {half(false)}
        {half(true)}
      </div>
    </div>
  );
}

export async function SponsorWall() {
  const t = await getTranslations("landing.sponsor.wall");
  const sponsors = await getPublicSponsors();
  const primary = sponsorPrimaryCtaTarget(await getLocale());
  const sinceLabel = t("sinceLabel");
  const isEmpty = sponsors.length === 0;

  // Two staggered rows once there are enough names; a single row before that.
  const twoRows = sponsors.length >= 6;
  const rows: Sponsor[][] = twoRows
    ? [
        sponsors.filter((_, i) => i % 2 === 0),
        sponsors.filter((_, i) => i % 2 === 1),
      ]
    : [sponsors];

  return (
    <section className="bg-[var(--bento-canvas)] py-12 md:py-20">
      <div className="landing-shell">
        <div className="bento-tile overflow-hidden py-8 md:py-12">
          <div className="px-6 md:px-10">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <AnimateIn variant="fade-in" duration={0.45}>
                  <p className="text-[13px] font-semibold tracking-[0.04em] text-[#0071e3] uppercase dark:text-[#2997ff]">
                    {t("eyebrow")}
                  </p>
                </AnimateIn>
                <AnimateIn delay={0.05} duration={0.55}>
                  <h2
                    className="mt-2.5 text-[#1d1d1f] dark:text-[#f5f5f7]"
                    style={{
                      fontSize: "clamp(1.85rem, 4vw, 2.75rem)",
                      fontWeight: 600,
                      letterSpacing: "-0.034em",
                      lineHeight: 1.09,
                      textWrap: "balance",
                    }}
                  >
                    {t("title")}
                  </h2>
                </AnimateIn>
                <AnimateIn delay={0.1} duration={0.5}>
                  <p className="mt-3 text-[15.5px] leading-[1.6] text-[#6e6e73] md:text-[16.5px] dark:text-[#a1a1a6]">
                    {t("subtitle")}
                  </p>
                </AnimateIn>
              </div>

              {!isEmpty && (
                <AnimateIn delay={0.14} duration={0.45}>
                  <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--bento-border)] bg-[var(--bento-tile-muted)] px-4 py-2 text-[13.5px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
                    <Users
                      className="size-4 text-[#0071e3] dark:text-[#2997ff]"
                      strokeWidth={1.8}
                      aria-hidden
                    />
                    <span>{t("supporters", { count: sponsors.length })}</span>
                  </div>
                </AnimateIn>
              )}
            </div>
          </div>

          {isEmpty ? (
            <div className="px-6 md:px-10">
              <AnimateIn delay={0.18}>
                <div className="mt-8 flex justify-center rounded-[22px] border border-dashed border-[var(--bento-border-hover)] bg-[var(--bento-tile-muted)] px-6 py-12">
                  <div className="flex max-w-sm flex-col items-center text-center">
                    <span className="mb-5 inline-flex size-12 items-center justify-center rounded-2xl bg-[#0071e3]/10 text-[#0071e3] dark:bg-[#2997ff]/15 dark:text-[#2997ff]">
                      <Plus className="size-6" />
                    </span>
                    <h3 className="text-xl font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
                      {t("emptyTitle")}
                    </h3>
                    <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#6e6e73] dark:text-[#a1a1a6]">
                      {t("emptyDesc")}
                    </p>
                    {primary && (
                      <div className="mt-7">
                        <GlassLinkButton
                          href={primary.href}
                          external={primary.external}
                          material="tinted"
                          size="md"
                          icon={
                            primary.external ? (
                              <ArrowUpRight className="size-4" />
                            ) : (
                              <ArrowUp className="size-4" />
                            )
                          }
                          iconPosition="end"
                          className="bg-[#0071e3] text-white"
                        >
                          {t("becomeTitle")}
                        </GlassLinkButton>
                      </div>
                    )}
                  </div>
                </div>
              </AnimateIn>
            </div>
          ) : (
            <AnimateIn delay={0.18} variant="fade-in">
              <div className="uc-marquee mt-8 flex flex-col gap-3.5 border-t border-[var(--bento-border)] pt-8 md:mt-10 md:gap-4 md:pt-10">
                {rows.map((row, rowIndex) => {
                  const isLast = rowIndex === rows.length - 1;
                  // The join pill rides along the last row.
                  const itemCount = row.length + (isLast && primary ? 1 : 0);
                  const copies = Math.max(
                    1,
                    Math.ceil(MIN_ITEMS_PER_HALF / itemCount),
                  );
                  const duration = Math.max(
                    24,
                    Math.round(itemCount * copies * SECONDS_PER_ITEM),
                  );
                  return (
                    <MarqueeRow
                      key={rowIndex}
                      copies={copies}
                      // Slightly different speeds + a negative delay keep the rows
                      // from marching in lockstep.
                      duration={rowIndex % 2 === 0 ? duration : duration * 1.25}
                      delay={rowIndex * (duration / 3)}
                    >
                      {row.map((s) => (
                        <Nameplate
                          key={s.id}
                          sponsor={s}
                          sinceLabel={sinceLabel}
                        />
                      ))}
                      {isLast && primary && (
                        <JoinPlate
                          href={primary.href}
                          external={primary.external}
                          label={t("becomeTitle")}
                        />
                      )}
                    </MarqueeRow>
                  );
                })}
              </div>
            </AnimateIn>
          )}
        </div>
      </div>
    </section>
  );
}
