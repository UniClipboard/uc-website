import { Import } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { QuickStartGuide } from "./QuickStartGuide";
import styles from "./QuickStartSection.module.css";

export async function QuickStartSection() {
  const [t, hero, features] = await Promise.all([
    getTranslations("landing.howItWorks"),
    getTranslations("landing.hero"),
    getTranslations("landing.features"),
  ]);
  return (
    <section
      id="how-it-works"
      aria-labelledby="quick-start-title"
      className="bg-[var(--apple-elevated)] py-12 md:py-16"
    >
      <div className="landing-shell">
        <div className={styles.guide}>
          <div>
            <p className="text-[13px] font-semibold tracking-[0.04em] text-[var(--apple-blue)] uppercase">
              {t("eyebrow")}
            </p>
            <h2
              id="quick-start-title"
              className="mt-2.5 text-[clamp(1.9rem,4.2vw,3.1rem)] leading-[1.15] font-semibold tracking-tight text-balance"
            >
              {t("title")}
            </h2>
          </div>
          <QuickStartGuide
            labels={{
              platform: t("platform"),
              download: {
                mac: hero("downloadFor", { platform: "macOS" }),
                win: hero("downloadFor", { platform: "Windows" }),
                linux: hero("downloadFor", { platform: "Linux" }),
              },
              install: t("step1Desc"),
              paste: t("step2Title"),
              pasteMac: t("step2Desc", { shortcut: "Control+Command+V" }),
              pastePC: t("step2Desc", { shortcut: "Ctrl+Alt+V" }),
              pair: t("step3Title"),
              instructions: t("step3Desc"),
              optional: t("optional"),
            }}
          />
        </div>
        <div className="flex items-start gap-3 border-t border-[var(--apple-hairline-strong)] pt-6 text-[15px] leading-relaxed text-pretty md:justify-center">
          <Import
            aria-hidden
            className="mt-1 size-[18px] shrink-0 text-[var(--apple-blue)]"
          />
          <p className="text-[var(--apple-ink-secondary)]">
            <strong className="me-2 font-semibold text-[var(--apple-ink)]">
              {features("more.f13Title")}
            </strong>
            {features("more.f13Desc")}
          </p>
        </div>
      </div>
    </section>
  );
}
