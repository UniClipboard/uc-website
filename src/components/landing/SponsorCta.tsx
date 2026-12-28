import { ArrowUp, ArrowUpRight, Github, QrCode } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { BrandLogo } from "@/components/landing/BrandLogo";
import { GlassLinkButton } from "@/components/landing/GlassLinkButton";
import {
  GITHUB_REPO_URL,
  hasDirectQrSponsor,
  SPONSOR_CONTACT_EMAIL,
  sponsorPrimaryCtaTarget,
} from "@/lib/sponsors";

export async function SponsorCta() {
  const t = await getTranslations("landing.sponsor.cta");
  const locale = await getLocale();
  const hasQr = hasDirectQrSponsor(locale);
  const primary = sponsorPrimaryCtaTarget(locale);
  const sponsorMailHref = `mailto:${SPONSOR_CONTACT_EMAIL}?subject=${encodeURIComponent(
    t("claimMailSubject"),
  )}&body=${encodeURIComponent(t("claimMailBody"))}`;

  return (
    <section className="landing-shell pt-8 pb-20 text-center md:pt-12 md:pb-28">
      <div className="mx-auto max-w-2xl border-t border-[var(--bento-border)] pt-12 md:pt-16">
        <div className="mx-auto mb-5 grid size-12 place-items-center rounded-2xl bg-[#ffdbaf] text-[#351a10]">
          <BrandLogo size={30} variant="glyph" />
        </div>
        <h2 className="text-[clamp(1.85rem,4vw,2.75rem)] leading-tight font-semibold tracking-tight text-balance">
          {t("title")}
        </h2>
        <p className="mx-auto mt-3 max-w-lg leading-relaxed text-balance text-[var(--apple-ink-secondary)]">
          {t("subtitle")}
        </p>
        <div className="mx-auto mt-7 flex max-w-xs flex-col justify-center gap-3 sm:max-w-none sm:flex-row sm:flex-wrap">
          {primary && (
            <GlassLinkButton
              href={primary.href}
              external={primary.external}
              material="tinted"
              size="lg"
              icon={
                hasQr ? (
                  <QrCode className="size-4" />
                ) : (
                  <ArrowUpRight className="size-4" />
                )
              }
              iconPosition="start"
              className="justify-center bg-[#ffd5a1] text-[#351a10]"
            >
              {t("primary")}
              {hasQr && <ArrowUp className="size-4" aria-hidden />}
            </GlassLinkButton>
          )}
          <GlassLinkButton
            href={GITHUB_REPO_URL}
            external
            material="clear"
            size="lg"
            tint={0.14}
            icon={<Github className="size-4" />}
            iconPosition="start"
            className="justify-center text-white"
          >
            {t("secondary")}
          </GlassLinkButton>
        </div>
        {!hasQr && (
          <p className="mt-6 text-sm text-balance text-[var(--apple-ink-secondary)]">
            {t("note")}
          </p>
        )}
        <p className="mt-5 text-sm leading-relaxed text-balance text-[var(--apple-ink-secondary)]">
          {t("claimNoteBefore")}{" "}
          <a
            href={sponsorMailHref}
            className="underline underline-offset-4 hover:text-[var(--sponsor-accent)]"
          >
            {SPONSOR_CONTACT_EMAIL}
          </a>{" "}
          {t("claimNoteAfter")}
        </p>
      </div>
    </section>
  );
}
