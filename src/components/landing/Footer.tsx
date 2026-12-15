import { Mail } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { BrandLogo } from "@/components/landing/BrandLogo";
import { localePathPrefix } from "@/i18n/locale-meta";
import { getDocsHref } from "@/lib/docs-href";

function XGlyph({ size = 12 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden
      style={{ display: "block" }}
    >
      <path
        d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Z"
        fill="currentColor"
      />
    </svg>
  );
}

function BilibiliGlyph({ size = 13 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden
      style={{ display: "block" }}
    >
      <path
        d="M18.223 3.086a1.25 1.25 0 0 1 0 1.768L17.08 5.997l.831.001a3.5 3.5 0 0 1 3.5 3.5v8a3.5 3.5 0 0 1-3.5 3.5h-12a3.5 3.5 0 0 1-3.5-3.5v-8a3.5 3.5 0 0 1 3.5-3.5l.83-.001-1.142-1.143a1.25 1.25 0 1 1 1.768-1.768L9.732 5.999h4.535l2.188-2.913a1.25 1.25 0 0 1 1.768 0ZM17.911 8.5h-12a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1Zm-9.286 2.97a1.25 1.25 0 0 1 1.25 1.25v1.06a1.25 1.25 0 1 1-2.5 0v-1.06a1.25 1.25 0 0 1 1.25-1.25Zm6.75 0a1.25 1.25 0 0 1 1.25 1.25v1.06a1.25 1.25 0 1 1-2.5 0v-1.06a1.25 1.25 0 0 1 1.25-1.25Z"
        fill="currentColor"
      />
    </svg>
  );
}

export async function Footer() {
  const t = await getTranslations("landing.footer");
  const locale = await getLocale();
  const language = await getTranslations("languagePicker");
  const docsHref = getDocsHref(locale);
  const prefix = localePathPrefix(locale);
  const sponsorHref = `${prefix}/sponsor`;
  const privacyHref = `${prefix}/privacy`;
  const termsHref = `${prefix}/terms`;

  return (
    <footer className="apple-surface border-t border-white/[0.08] bg-[#09090b] py-[72px] pb-[56px] text-[#f5f5f7]">
      <div className="landing-shell">
        <div className="grid items-start gap-10 sm:grid-cols-2 md:grid-cols-[1.7fr_1fr_1fr_1.1fr]">
          {/* Wordmark + thanks blurb */}
          <div>
            <div className="mb-4 flex items-center gap-3">
              <div className="flex size-8 items-center justify-center rounded-[9px] bg-white text-[#09090b]">
                <BrandLogo size={20} variant="glyph" />
              </div>
              <span className="text-[18px] font-semibold tracking-[-0.025em] text-[#f5f5f7]">
                Unic
              </span>
            </div>
            <p className="m-0 max-w-[360px] text-[13.5px] leading-[1.6] text-[#a1a1a6]">
              {t("thanksDesc")}
            </p>
          </div>

          {/* Project links */}
          <div>
            <div className="mb-4 text-[12px] font-semibold tracking-[0.04em] text-[#86868b] uppercase">
              {t("linksTitle")}
            </div>
            <div className="flex flex-col gap-1 text-[13.5px]">
              {[
                {
                  href: "https://github.com/UniClipboard/UniClipboard",
                  label: t("repo"),
                  external: true,
                },
                {
                  href: "https://github.com/UniClipboard/UniClipboard/issues",
                  label: t("issues"),
                  external: true,
                },
                {
                  href: "https://github.com/UniClipboard/UniClipboard/releases",
                  label: t("releases"),
                  external: true,
                },
                {
                  href: docsHref,
                  label: t("docs"),
                  external: false,
                },
                {
                  href: sponsorHref,
                  label: t("sponsor"),
                  external: false,
                },
              ].map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  {...(l.external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className="inline-flex min-h-8 items-center text-[#d2d2d7] transition-colors hover:text-white"
                >
                  {l.label}
                </a>
              ))}
            </div>
          </div>

          {/* Tech stack */}
          <div>
            <div className="mb-4 text-[12px] font-semibold tracking-[0.04em] text-[#86868b] uppercase">
              {t("stackTitle")}
            </div>
            <div className="flex flex-col gap-1 text-[13.5px]">
              {[
                { href: "https://go.dev/", label: "Go (unicd core)" },
                { href: "https://www.lua.org/", label: "Lua Plugins" },
                {
                  href: "https://github.com/UniClipboard/UniClipboard/tree/main/app/service",
                  label: "unic CLI",
                },
                {
                  href: "https://www.gnu.org/licenses/agpl-3.0.html",
                  label: "AGPL-3.0",
                },
              ].map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-8 items-center text-[#d2d2d7] transition-colors hover:text-white"
                >
                  {l.label}
                </a>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <div className="mb-4 text-[12px] font-semibold tracking-[0.04em] text-[#86868b] uppercase">
              {t("contactTitle")}
            </div>
            <div className="flex flex-col gap-1.5">
              <a
                href="https://x.com/uniclipboard"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-8 items-center gap-2.5 text-[13.5px] font-medium text-[#d2d2d7] transition-colors hover:text-white"
              >
                <span className="inline-flex size-7 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-[#f5f5f7] transition-colors group-hover:bg-white group-hover:text-black">
                  <XGlyph size={12} />
                </span>
                <span>{t("twitter")}</span>
              </a>
              <a
                href="https://x.com/mkdir700"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-8 items-center gap-2.5 text-[13.5px] font-medium text-[#d2d2d7] transition-colors hover:text-white"
              >
                <span className="inline-flex size-7 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-[#f5f5f7] transition-colors group-hover:bg-white group-hover:text-black">
                  <XGlyph size={12} />
                </span>
                <span>{t("authorTwitter")}</span>
              </a>
              <a
                href="https://space.bilibili.com/473609649"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-8 items-center gap-2.5 text-[13.5px] font-medium text-[#d2d2d7] transition-colors hover:text-white"
              >
                <span className="inline-flex size-7 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-[#f5f5f7] transition-colors group-hover:bg-white group-hover:text-black">
                  <BilibiliGlyph size={13} />
                </span>
                <span>{t("bilibili")}</span>
              </a>
              <a
                href="mailto:hello@uniclipboard.app"
                className="group inline-flex min-h-8 items-center gap-2.5 text-[13.5px] font-medium text-[#d2d2d7] transition-colors hover:text-white"
              >
                <span className="inline-flex size-7 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-[#f5f5f7] transition-colors group-hover:bg-white group-hover:text-black">
                  <Mail size={13} strokeWidth={1.6} />
                </span>
                <span>{t("email")}</span>
              </a>
            </div>
          </div>
        </div>

        {!["en", "zh", "ru"].includes(locale) && (
          <p className="mt-10 text-sm text-[#86868b]">{language("draft")}</p>
        )}

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6 text-[12px] text-[#86868b]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>{t("copyright")}</span>
            <a
              href={privacyHref}
              className="text-[#a1a1a6] transition-colors hover:text-white"
            >
              {t("privacy")}
            </a>
            <a
              href={termsHref}
              className="text-[#a1a1a6] transition-colors hover:text-white"
            >
              {t("terms")}
            </a>
          </div>
          <span>{t("rustNote")}</span>
        </div>
      </div>
    </footer>
  );
}
