"use client";

import {
  ArrowRight,
  Check,
  ChevronUp,
  Command,
  Download,
  Plus,
} from "lucide-react";
import { useEffect, useState } from "react";

import { Link } from "@/i18n/intent-link";
import { detectPlatform } from "@/lib/detect-platform";

import { BrandLogo } from "./BrandLogo";
import { PlatformGlyph } from "./PlatformGlyphs";
import styles from "./QuickStartSection.module.css";

const systems = [
  ["mac", "macOS"],
  ["win", "Windows"],
  ["linux", "Linux"],
] as const;
type Desktop = (typeof systems)[number][0];

type Labels = {
  platform: string;
  download: Record<Desktop, string>;
  install: string;
  paste: string;
  pasteMac: string;
  pastePC: string;
  pair: string;
  instructions: string;
  optional: string;
};

export function QuickStartGuide({ labels }: { labels: Labels }) {
  const [os, setOS] = useState<Desktop>("win");
  useEffect(() => {
    const detected = detectPlatform();
    if (detected === "mac" || detected === "ios") setOS("mac");
    if (detected === "linux") setOS("linux");
  }, []);
  const mac = os === "mac";

  return (
    <>
      <fieldset className={styles.platforms}>
        <legend className="sr-only">{labels.platform}</legend>
        {systems.map(([key, name]) => (
          <label key={key}>
            <input
              type="radio"
              name="quick-start-platform"
              value={key}
              checked={os === key}
              onChange={() => setOS(key)}
            />
            <span dir="ltr">
              <PlatformGlyph os={key} size={18} />
              {name}
            </span>
          </label>
        ))}
      </fieldset>

      <ol className={styles.steps}>
        <li>
          <div className={styles.art} aria-hidden>
            <div className={styles.app}>
              <BrandLogo variant="glyph" size={72} />
              <span className={styles.badge}>
                <Download strokeWidth={2.5} />
              </span>
            </div>
          </div>
          <div className={styles.copy}>
            <h3>
              <Link
                href={`/download#platform-${os}`}
                className={styles.download}
              >
                {labels.download[os]}
                <ArrowRight
                  aria-hidden
                  className="size-5 shrink-0 rtl:rotate-180"
                />
              </Link>
            </h3>
            <p>{labels.install}</p>
          </div>
        </li>
        <li>
          <div className={styles.art} aria-hidden dir="ltr">
            <div className={styles.keys}>
              <kbd>{mac ? <ChevronUp strokeWidth={2.5} /> : "Ctrl"}</kbd>
              <Plus />
              <kbd>{mac ? <Command /> : "Alt"}</kbd>
              <Plus />
              <kbd>V</kbd>
            </div>
          </div>
          <div className={styles.copy}>
            <h3>{labels.paste}</h3>
            <p aria-live="polite">{mac ? labels.pasteMac : labels.pastePC}</p>
          </div>
        </li>
        <li>
          <div className={styles.art} aria-hidden>
            <div className={styles.laptop}>
              <FingerprintCat />
            </div>
            <div className={styles.phone}>
              <FingerprintCat />
            </div>
            <span className={styles.badge}>
              <Check strokeWidth={3.5} />
            </span>
          </div>
          <div className={styles.copy}>
            <h3>
              {labels.pair}
              <small>{labels.optional}</small>
            </h3>
            <p>{labels.instructions}</p>
          </div>
        </li>
      </ol>
    </>
  );
}

// Pairing shows the same pixel cat on both screens for a matching fingerprint.
function FingerprintCat() {
  return (
    <svg viewBox="0 0 20 18" shapeRendering="crispEdges">
      <path
        fill="#ffb464"
        d="M3 0h1v1h1v1h1v1h1v1h5V3h1V2h1V1h1V0h1v12h-1v4h2v-1h1v-4h2v5h-1v1h-2v1H4v-6H3z"
      />
      <path
        fill="#d97c45"
        d="M4 2h1v2H4zm10 0h1v2h-1zM7 4h1v2H7zm2 0h1v3H9zm2 0h1v2h-1zM4 13h11v1H4z"
      />
      <path fill="#fff1cc" d="M6 9h7v3H6zm1 5h5v4H7zm-3 3h2v1H4zm9 0h2v1h-2z" />
      <path fill="#232334" d="M5 7h2v2H5zm7 0h2v2h-2zm-4 3h3v1H8z" />
    </svg>
  );
}
