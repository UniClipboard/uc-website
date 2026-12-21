import { Cpu, Layers, Lock, Puzzle } from "lucide-react";
import { getTranslations } from "next-intl/server";

const benefits = [
  { key: "c1", icon: Layers },
  { key: "c2", icon: Cpu },
  { key: "c3", icon: Lock },
  { key: "c4", icon: Puzzle },
] as const;

export async function WhyUnicSection() {
  const t = await getTranslations("landing.why");

  return (
    <section id="why-unic" className="pt-16 pb-10 md:pt-24 md:pb-16">
      <div className="landing-shell grid items-start gap-10 lg:grid-cols-[1fr_1.55fr] lg:gap-20">
        <div className="lg:sticky lg:top-28">
          <p className="text-[13px] font-semibold tracking-[0.04em] text-[var(--apple-blue)] uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 text-[clamp(1.9rem,4.2vw,3.1rem)] leading-[1.12] font-semibold tracking-[-0.035em] text-balance">
            {t("title")}
          </h2>
        </div>
        <div className="divide-y divide-[var(--apple-hairline-strong)]">
          {benefits.map(({ key, icon: Icon }) => (
            <div
              key={key}
              className="grid grid-cols-[auto_1fr] gap-4 py-7 first:pt-0 last:pb-0 sm:gap-6"
            >
              <Icon
                aria-hidden
                className="mt-1 size-6 text-[var(--apple-blue)]"
                strokeWidth={1.65}
              />
              <div>
                <h3 className="mb-2 text-xl leading-snug font-semibold tracking-tight md:text-2xl">
                  {t(`${key}Title`)}
                </h3>
                <p className="leading-relaxed text-pretty text-[var(--apple-ink-secondary)]">
                  {t(`${key}Desc`)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
