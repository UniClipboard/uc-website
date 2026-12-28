import { ArrowDown, Heart } from "lucide-react";
import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";

import {
  monogramFor,
  type Sponsor,
  sponsorPrimaryCtaTarget,
  sponsorProfileId,
} from "@/lib/sponsors";
import { getPublicSponsors } from "@/lib/sponsors-store";

import styles from "./SponsorHero.module.css";

function SponsorOrbit({ sponsors }: { sponsors: Sponsor[] }) {
  // Reserve the two prominent positions for people who left a message.
  const preview = sponsors.slice(0, 12);
  const speakers = preview.filter((s) => s.note?.trim()).slice(0, 2);
  const people = [...speakers, ...preview.filter((s) => !speakers.includes(s))];

  return people.map((person, index) => {
    const { initials, bg, fg } = monogramFor(person.name);
    return (
      <div key={person.id} className={styles.orb}>
        <button
          type="button"
          popoverTarget={sponsorProfileId(person)}
          title={person.name}
          aria-label={person.name}
        >
          {person.avatar ? (
            <Image
              src={person.avatar}
              alt=""
              width={88}
              height={88}
              priority
              unoptimized
            />
          ) : (
            <span style={{ backgroundColor: bg, color: fg }}>{initials}</span>
          )}
          {index < speakers.length && (
            <span className={styles.quote} dir="auto">
              {person.note}
            </span>
          )}
        </button>
      </div>
    );
  });
}

export async function SponsorHero() {
  const t = await getTranslations("landing.sponsor.hero");
  const sponsors = await getPublicSponsors();
  const primary = sponsorPrimaryCtaTarget(await getLocale());
  const count = sponsors.length;

  return (
    <section className={styles.hero}>
      <div className={styles.stage}>
        <div className={styles.scene}>
          <div aria-hidden className={styles.rings} />
          <svg
            aria-hidden
            className="absolute inset-0 -z-1 size-full text-[#ffd196]"
            viewBox="0 0 1000 600"
            fill="currentColor"
            preserveAspectRatio="none"
          >
            <path
              d="M0 -8Q0 0 8 0Q0 0 0 8Q0 0 -8 0Q0 0 0 -8"
              id="sponsor-spark"
              transform="translate(143 90)"
            />
            <use href="#sponsor-spark" x="536" y="-24" />
            <use href="#sponsor-spark" x="103" y="290" />
            <use href="#sponsor-spark" x="621" y="413" />
            <use href="#sponsor-spark" x="739" y="140" />
          </svg>
          <div className={styles.copy}>
            <div className={styles.count}>
              <svg
                width="19"
                height="16"
                viewBox="0 0 13 11"
                fill="#ffb373"
                aria-hidden
              >
                <path d="M1 1h1V0h3v1h1v1h1V1h1V0h3v1h1v1h1v3h-1v1h-1v1h-1v1H9v1H8v1H7v1H6v-1H5V9H4V8H3V7H2V6H1V5H0V2h1Z" />
              </svg>
              {count ? t("count", { count }) : t("eyebrow")}
            </div>
            <h1>
              {t("title")}
              <br />
              <span>
                {t("titleLine2")}
                <svg viewBox="0 0 300 21" fill="currentColor" aria-hidden>
                  <path d="M2 15Q121 -7 263 6Q299 10 295 14Q161 2 9 20Q-1 20 2 15M76 18Q149 9 230 13Q151 14 86 21Z" />
                </svg>
              </span>
            </h1>
            <p>
              {t("description")}
              <br />
              {t("thanks")}
            </p>
            <div className={styles.actions}>
              {primary && (
                <a
                  href={primary.href}
                  target={primary.external ? "_blank" : undefined}
                  rel={primary.external ? "noopener noreferrer" : undefined}
                >
                  <Heart size={19} aria-hidden />
                  {count ? t("primaryCta") : t("eyebrow")}
                </a>
              )}
              {count > 0 && (
                <a href="#sponsor-wall">
                  {t("secondaryCta")}
                  <ArrowDown size={16} aria-hidden />
                </a>
              )}
            </div>
          </div>
          {count > 0 && (
            <div className={styles.orbit}>
              <SponsorOrbit sponsors={sponsors} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
