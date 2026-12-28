import { ArrowUpRight, Sparkles, X } from "lucide-react";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";

import { Monogram } from "@/components/landing/Monogram";
import {
  type Sponsor,
  sponsorPrimaryCtaTarget,
  sponsorProfileId,
} from "@/lib/sponsors";
import { getPublicSponsors } from "@/lib/sponsors-store";

import styles from "./SponsorWall.module.css";

function Portrait({ person }: { person: Sponsor }) {
  return person.avatar ? (
    <Image
      src={person.avatar}
      alt=""
      width={76}
      height={76}
      unoptimized
      className="size-full rounded-full object-cover"
    />
  ) : (
    <Monogram name={person.name} size={54} />
  );
}

export async function SponsorWall() {
  const t = await getTranslations("landing.sponsor.wall");
  const hero = await getTranslations("landing.sponsor.hero");
  const sponsors = await getPublicSponsors();
  const primary = sponsorPrimaryCtaTarget(await getLocale());

  return (
    <section
      id="sponsor-wall"
      aria-labelledby="wall-title"
      className="landing-shell scroll-mt-20 py-12 text-center md:py-20"
    >
      <p className="text-[13px] font-semibold tracking-wide text-[var(--sponsor-accent)] uppercase">
        {t("eyebrow")}
        {sponsors.length > 0 && (
          <> · {t("supporters", { count: sponsors.length })}</>
        )}
      </p>
      <h2
        id="wall-title"
        className="mt-2.5 text-[clamp(1.85rem,4vw,2.75rem)] leading-tight font-semibold tracking-tight text-balance"
      >
        {t(sponsors.length ? "title" : "emptyTitle")}
      </h2>
      <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-balance text-[var(--apple-ink-secondary)]">
        {t(sponsors.length ? "subtitle" : "emptyDesc")}
      </p>
      {sponsors.length ? (
        <ul className={styles.gallery}>
          {sponsors.map((person) => (
            <li key={person.id}>
              <button
                type="button"
                popoverTarget={sponsorProfileId(person)}
                className={styles.member}
              >
                <span className={styles.portrait}>
                  <Portrait person={person} />
                  {person.tier === "gold" && (
                    <Sparkles
                      className={styles.gold}
                      aria-label={t("goldLabel")}
                    />
                  )}
                </span>
                <bdi>{person.name}</bdi>
              </button>
              <div
                id={sponsorProfileId(person)}
                popover="auto"
                className={styles.profile}
                role="dialog"
                aria-label={person.name}
              >
                <button
                  type="button"
                  aria-label={hero("close")}
                  popoverTarget={sponsorProfileId(person)}
                  popoverTargetAction="hide"
                  className="absolute end-1 top-1 cursor-pointer p-3.5"
                >
                  <X size={18} aria-hidden />
                </button>
                <span className={styles.portrait}>
                  <Portrait person={person} />
                </span>
                <strong dir="auto" className="mt-4 block text-xl">
                  {person.name}
                </strong>
                {person.since && (
                  <p className="mt-1 text-sm text-[var(--apple-ink-secondary)]">
                    {t("sinceLabel")} <bdi>{person.since}</bdi>
                  </p>
                )}
                {person.note && (
                  <p
                    dir="auto"
                    className="mt-4 leading-relaxed whitespace-pre-line"
                  >
                    {person.note}
                  </p>
                )}
                {person.url && (
                  <a
                    href={person.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm text-[var(--sponsor-accent)] hover:underline"
                  >
                    {t("viewProfile")} <ArrowUpRight size={16} aria-hidden />
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        primary && (
          <a
            href={primary.href}
            target={primary.external ? "_blank" : undefined}
            rel={primary.external ? "noopener noreferrer" : undefined}
            className="mt-6 inline-block rounded-full bg-[#ffd5a1] px-6 py-3 font-medium text-[#351a10]"
          >
            {t("becomeTitle")}
          </a>
        )
      )}
    </section>
  );
}
