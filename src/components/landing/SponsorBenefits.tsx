import {
  ArrowUpRight,
  BadgeCheck,
  Heart,
  MessageCircle,
  Plus,
  Sparkles,
  Vote,
} from "lucide-react";
import { getTranslations } from "next-intl/server";

import { GlassLinkButton } from "@/components/landing/GlassLinkButton";
import { CloudRelay } from "@/components/landing/illustrations/CloudRelay";
import { SPONSOR_CLOUD_TRAFFIC } from "@/lib/sponsors";

import styles from "./SponsorBenefits.module.css";

const perks = [
  { key: "wall", Icon: Sparkles },
  { key: "badge", Icon: BadgeCheck },
  { key: "feedback", Icon: Vote },
  { key: "contact", Icon: MessageCircle },
] as const;

export async function SponsorBenefits() {
  const translate = await getTranslations("landing.sponsor.benefits");

  return (
    <section
      id="sponsor-benefits"
      aria-labelledby="benefits-title"
      className={`${styles.section} scroll-mt-16 bg-[var(--bento-canvas)] py-12 md:py-16`}
    >
      <div className="landing-shell max-[370px]:px-4">
        <header className="mb-[clamp(28px,3vw,40px)] max-w-[700px]">
          <p className="text-[13px] font-semibold tracking-[0.04em] text-[#0062c7] uppercase dark:text-[#65b6ff]">
            {translate("eyebrow")}
          </p>
          <h2
            id="benefits-title"
            className="mt-2.5 text-[clamp(1.85rem,4vw,2.75rem)] leading-[1.12] font-semibold tracking-[-0.034em] text-balance"
          >
            {translate("title")}
          </h2>
          <p className="mt-3.5 text-[clamp(0.96875rem,1.5vw,1.03125rem)] leading-[1.6] text-pretty text-[var(--apple-ink-secondary)]">
            {translate("subtitle")}
          </p>
        </header>

        <article
          aria-labelledby="cloud-title"
          className={`bento-tile-accent ${styles.cloud}`}
        >
          <div className={styles.copy}>
            <h3
              id="cloud-title"
              className="text-[clamp(1.125rem,5.55vw,1.875rem)] leading-[1.3] font-semibold tracking-[-0.03em] text-balance break-keep text-[var(--apple-ink)] sm:text-[clamp(1.25rem,2.55vw,1.875rem)]"
            >
              {translate("cloud.title")}
            </h3>
            <p className="mt-3 text-[15.5px] leading-[1.65] text-balance">
              {translate("cloud.desc")}
            </p>
            <dl className={styles.traffic}>
              {Object.entries(SPONSOR_CLOUD_TRAFFIC).map(([key, quota]) => {
                const [amount, unit] = quota.split(" ");
                return (
                  <div key={key} className="flex flex-col-reverse gap-1.5">
                    <dt className="text-sm leading-normal font-medium text-balance hyphens-auto">
                      {translate(`cloud.${key}`)}
                    </dt>
                    <dd className={styles.amount}>
                      {key === "permanent" && (
                        <Plus aria-hidden className={styles.plus} />
                      )}
                      <bdi dir="ltr">
                        {amount} <span>{unit}</span>
                      </bdi>
                    </dd>
                  </div>
                );
              })}
            </dl>
            <GlassLinkButton
              href="https://cloud.uniclipboard.app/#how-it-works"
              external
              material="tinted"
              icon={<ArrowUpRight aria-hidden />}
              className={styles.learn}
            >
              {translate("cloud.learn")}
            </GlassLinkButton>
          </div>
          <div className={styles.relay} aria-hidden>
            <CloudRelay />
          </div>
        </article>

        <ul className="mt-4 grid gap-4 sm:grid-cols-2 md:mt-5 md:gap-5 lg:grid-cols-4">
          {perks.map(({ key, Icon }) => (
            <li
              key={key}
              className="bento-tile grid grid-cols-[auto_1fr] content-start gap-x-3.5 gap-y-1.5 p-[22px] sm:gap-x-3 sm:gap-y-3.5 sm:p-[26px] lg:gap-x-2.5 lg:p-[clamp(18px,10vw-84px,26px)]"
            >
              <span
                className={`row-span-2 grid size-10 place-items-center rounded-[15px] sm:row-auto ${
                  key === "wall"
                    ? "bg-amber-500/13 text-[#c77400] dark:text-[#ffc467]"
                    : "bg-current/10 text-[var(--apple-blue)]"
                }`}
              >
                <Icon aria-hidden className="size-5" strokeWidth={1.75} />
              </span>
              <h3 className="self-center text-[17px] leading-[1.4] font-semibold tracking-[-0.02em] text-balance">
                {translate(`items.${key}.title`)}
              </h3>
              <p className="text-[14.5px] leading-[1.65] text-balance text-[var(--apple-ink-secondary)] sm:col-span-full">
                {translate(`items.${key}.desc`)}
              </p>
            </li>
          ))}
        </ul>
        <p
          className={`${styles.thanks} mt-8 text-center text-[14.5px] leading-[1.65] text-balance text-[var(--apple-ink-secondary)]`}
        >
          <Heart
            aria-hidden
            className="me-1.5 inline size-[17px] fill-[#f26177] stroke-none align-[-0.18em]"
          />
          {translate("thanks")}
        </p>
      </div>
    </section>
  );
}
