import {
  ArrowUpRight,
  Globe,
  LockKeyhole,
  Send,
  Shield,
  ShieldCheck,
} from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { CopyableCommand } from "@/components/download/CopyableCommand";
import { Link } from "@/i18n/intent-link";

import { defaultHeroFilmLang } from "./hero-film-config";
import { ProductScene } from "./illustrations/ProductScene";

const keycap =
  "inline-block rounded-md border border-b-2 border-[var(--apple-hairline-strong)] bg-[var(--apple-elevated)] px-2 py-1 font-sans text-xs font-semibold whitespace-nowrap text-[var(--apple-ink)]";

function Feature({
  id,
  label,
  title,
  description,
  scene,
  reverse = false,
  children,
}: {
  id: string;
  label: string;
  title: string;
  description: string;
  scene: ReactNode;
  reverse?: boolean;
  children?: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={id + "-title"}
      className={`grid items-center gap-x-[6%] gap-y-6 ${reverse ? "lg:grid-cols-[1.34fr_1fr]" : "lg:grid-cols-[1fr_1.34fr]"}`}
    >
      <div className={reverse ? "min-w-0 lg:order-last" : "min-w-0"}>
        <p className="text-sm font-semibold text-[var(--apple-blue)]">
          <bdi>{label}</bdi>
        </p>
        <h2
          id={id + "-title"}
          className="mt-3 text-[clamp(1.875rem,3.35vw,2.875rem)] leading-[1.16] font-semibold tracking-tight text-balance whitespace-pre-line"
        >
          {title}
        </h2>
        <p className="mt-5 text-[17px] leading-relaxed text-pretty text-[var(--apple-ink-secondary)]">
          {description}
        </p>
        {children}
      </div>
      {scene}
    </section>
  );
}

export async function FeaturesSection() {
  const [t, locale, pkg, footer] = await Promise.all([
    getTranslations("landing.features"),
    getLocale(),
    getTranslations("downloadPage.pkg"),
    getTranslations("landing.footer"),
  ]);
  const lang = defaultHeroFilmLang(locale);
  return (
    <section
      id="features"
      aria-label={t("eyebrow")}
      className="landing-shell py-12 md:py-20"
    >
      <div className="mx-auto flex max-w-[660px] flex-col gap-16 md:gap-24 lg:max-w-[1104px]">
        <Feature
          id="history"
          scene={<ProductScene scene="history" lang={lang} />}
          label={t("h1.eyebrow")}
          title={t("h1.title")}
          description={t("h1.lede")}
        >
          <dl className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-sm text-[var(--apple-ink-secondary)]">
            {(
              [
                ["Enter", "keys.rich"],
                ["Shift + Enter", "keys.plain"],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="flex items-center gap-2">
                <dt>
                  <kbd dir="ltr" className={keycap}>
                    {key}
                  </kbd>
                </dt>
                <dd>{t(label)}</dd>
              </div>
            ))}
          </dl>
        </Feature>

        <Feature
          id="floating-stack"
          scene={<ProductScene scene="stack" lang={lang} />}
          label={t("stack.name")}
          title={t("stack.title")}
          description={t("stack.description")}
          reverse
        >
          <p className="mt-4 text-base leading-relaxed text-pretty">
            {t.rich("stack.history", {
              key: (label) => (
                <kbd dir="ltr" className={keycap}>
                  {label}
                </kbd>
              ),
            })}
          </p>
        </Feature>

        <Feature
          id="sync"
          scene={<ProductScene scene="sync" lang={lang} />}
          label={t("h2.eyebrow")}
          title={t("h2.title")}
          description={t("h2.lede")}
        >
          <dl className="mt-5 space-y-4 text-[15px] leading-relaxed">
            <div>
              <dt className="flex items-center gap-2 font-semibold">
                <LockKeyhole
                  aria-hidden
                  className="size-4 shrink-0 text-[var(--apple-blue)]"
                />
                <span>
                  {t("h2.paired")} · {t("h2.encryption")}
                </span>
              </dt>
              <dd className="mt-1 ps-6 text-pretty text-[var(--apple-ink-secondary)]">
                {t("more.f10Desc")}
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-2 font-semibold">
                <Send
                  aria-hidden
                  className="size-4 shrink-0 text-[var(--apple-blue)] rtl:-scale-x-100"
                />
                {t("more.f5Title")}
              </dt>
              <dd className="mt-1 ps-6 text-pretty text-[var(--apple-ink-secondary)]">
                {t("more.f5Desc")}
              </dd>
            </div>
          </dl>
        </Feature>

        <Feature
          id="action-cue"
          scene={<ProductScene scene="cue" lang={lang} />}
          label={t("cue.name")}
          title={t("cue.title")}
          description={t("cue.description")}
          reverse
        >
          <p className="mt-4 text-base leading-relaxed text-pretty">
            {t("cue.hint")}
          </p>
        </Feature>

        <Feature
          id="actions"
          scene={<ProductScene scene="actions" lang={lang} />}
          label={t("actions.eyebrow")}
          title={t("actions.title")}
          description={t("actions.description")}
        >
          <ul className="mt-5 space-y-3 text-[15px] leading-relaxed text-[var(--apple-ink-secondary)]">
            {(
              [
                [Shield, "guard"],
                [LockKeyhole, "share"],
                [Globe, "sync"],
              ] as const
            ).map(([Icon, key]) => (
              <li key={key} className="flex items-start gap-2.5">
                <Icon
                  aria-hidden
                  className="mt-1 size-4 shrink-0 text-[var(--apple-blue)]"
                />
                <span className="text-pretty">
                  {t.rich(`actions.${key}`, {
                    b: (text) => (
                      <strong className="font-semibold text-[var(--apple-ink)]">
                        {text}
                      </strong>
                    ),
                  })}
                </span>
              </li>
            ))}
          </ul>
        </Feature>

        <Feature
          id="local-control"
          scene={<ProductScene scene="audit" lang={lang} />}
          label={t("control.eyebrow")}
          title={t("control.title")}
          description={t("control.description")}
          reverse
        >
          <p className="mt-4 flex items-start gap-2.5 text-base leading-relaxed text-pretty">
            <ShieldCheck
              aria-hidden
              className="mt-1 size-5 shrink-0 text-[var(--apple-blue)]"
            />
            {t("control.privacy")}
          </p>
          <Link
            href="/privacy"
            className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--apple-blue)] underline-offset-4 hover:underline"
          >
            {footer("privacy")}
            <ArrowUpRight aria-hidden className="size-4 rtl:-rotate-90" />
          </Link>
        </Feature>

        <Feature
          id="cli"
          scene={<ProductScene scene="cli" lang={lang} />}
          label="unic CLI"
          title={t("terminal")}
          description={t("terminalDescription")}
        >
          <div
            dir="ltr"
            className="mt-5 space-y-2 rounded-2xl bg-[#101e35] p-4 font-mono text-[13px] text-[#f4f7ff] sm:text-sm"
          >
            {[
              "history list",
              "send --to laptop -f ./photos",
              "recv 482913",
            ].map((command) => (
              <div key={command} className="flex items-start gap-2.5 ps-1">
                <span aria-hidden className="text-[#9dc7ff] select-none">
                  $
                </span>
                <code>
                  <span className="text-[#81efd2]">unic</span> {command}
                </code>
              </div>
            ))}
            <div className="pt-2">
              <CopyableCommand
                command="npm install -g @uniclipboard/cli"
                copyLabel={pkg("copy")}
                copiedLabel={pkg("copied")}
                dark
              />
            </div>
          </div>
        </Feature>
      </div>
    </section>
  );
}
