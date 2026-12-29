import { File, Folder, MousePointer2, SquareTerminal, X } from "lucide-react";
import Image from "next/image";

import type { HeroFilmLang } from "../hero-film-config";
import { GlyphAndroid } from "../PlatformGlyphs";
import { featureMotion } from "./feature-motion";
import { FeatureArt } from "./FeatureArt";
import actionsEn from "./product/actions-en.webp";
import actionsZh from "./product/actions-zh.webp";
import auditEn from "./product/audit-en.webp";
import auditZh from "./product/audit-zh.webp";
import desktopEn from "./product/desktop-en.webp";
import desktopZh from "./product/desktop-zh.webp";
import phoneEn from "./product/phone-en.webp";
import phoneZh from "./product/phone-zh.webp";
import previewEn from "./product/preview-en.webp";
import previewZh from "./product/preview-zh.webp";
import searchEn from "./product/search-en.webp";
import searchZh from "./product/search-zh.webp";
import terminal from "./product/terminal.webp";
import wallpaper from "./product/wallpaper.webp";
import styles from "./ProductScene.module.css";

// Stills follow the same two language editions as the homepage film.
const screens = {
  zh: {
    search: searchZh,
    desktop: desktopZh,
    phone: phoneZh,
    preview: previewZh,
    actions: actionsZh,
    audit: auditZh,
  },
  en: {
    search: searchEn,
    desktop: desktopEn,
    phone: phoneEn,
    preview: previewEn,
    actions: actionsEn,
    audit: auditEn,
  },
};

type Scene = keyof (typeof featureMotion)[HeroFilmLang];

// Idle 20 × 14 sprite from the desktop app's stackui/pixel_cat.go.
function PerchedCat() {
  return (
    <svg viewBox="0 0 20 14" shapeRendering="crispEdges" className={styles.cat}>
      <path
        fill="#14161c"
        d="M5 2h1v1H5zm7 0h1v1h-1zM5 4h8v1H5zM3 5h1v4H3zm11 0h1v4h-1zM4 9h1v2H4zm9 0h1v2h-1zm4 0h1v1h-1zM5 13h2v1H5zm6 0h2v1h-2z"
      />
      <path
        fill="#eef0f6"
        d="M5 3h1v1H5zm7 0h1v1h-1zM4 5h10v4h-1v2H5V9H4zm10 5h1v1h-1zm1-1h2v1h-2z"
      />
      <path fill="white" d="M6 11h6v1H6zm-1 1h2v1H5zm6 0h2v1h-2z" />
      <path fill="#1e222c" d="M6 6h1v1H6zm5 0h1v1h-1z" />
      <path fill="#f7a8b8" d="M6 3h1v1H6zm5 0h1v1h-1zM8 8h2v1H8z" />
    </svg>
  );
}

function Stack({ zh }: { zh: boolean }) {
  return (
    <>
      <div className={styles.form}>
        <div className={styles.formTitle}>
          <span />
          {zh ? "客户资料表单" : "Contact details"}
        </div>
        <div className={styles.fields}>
          {zh ? "姓名" : "Name"}
          <div>{zh ? "林青" : "Lin Qing"}</div>
          {zh ? "邮箱" : "Email"}
          <div className={styles.focusField} />
          {zh ? "主页" : "Website"}
          <div />
        </div>
      </div>
      <div className={styles.deck}>
        <PerchedCat />
        <MousePointer2 className={styles.pointer} />
        <div className={styles.card}>
          <div className={styles.queue}>
            <span>2 / 3</span>
            {zh ? "文本" : "Text"}
            <span>⌘V</span>
          </div>
          <strong>lin@uniclipboard.app</strong>
          <span>{zh ? "下一张： " : "Next: "}uniclipboard.app</span>
        </div>
      </div>
    </>
  );
}

function Cue({ zh }: { zh: boolean }) {
  return (
    <div className={styles.pill}>
      <span>
        <Folder />
        {zh ? "在文件夹中显示" : "Show in folder"}
        <kbd>Space</kbd>
      </span>
      <span>
        <File />
        {zh ? "打开文件" : "Open file"}
      </span>
      <span>
        <X />
      </span>
    </div>
  );
}

export function ProductScene({
  scene,
  lang,
}: {
  scene: Scene;
  lang: HeroFilmLang;
}) {
  const images = screens[lang];
  const zh = lang === "zh";
  return (
    <FeatureArt scene={scene} {...featureMotion[lang][scene]}>
      <div className={styles.stage} lang={zh ? "zh-Hans" : "en"}>
        {scene === "actions" ? (
          <Image src={images.actions} alt="" fill unoptimized />
        ) : (
          <Image
            src={wallpaper}
            alt=""
            unoptimized
            className={styles.wallpaper}
          />
        )}
        {scene === "history" && (
          <Image
            src={images.search}
            alt=""
            unoptimized
            className={styles.search}
          />
        )}
        {scene === "stack" && <Stack zh={zh} />}
        {scene === "sync" && (
          <>
            <Image
              src={images.desktop}
              alt=""
              unoptimized
              className={styles.desktop}
            />
            <Image
              src={images.phone}
              alt=""
              unoptimized
              className={styles.phone}
            />
          </>
        )}
        {scene === "cue" && (
          <>
            <Image
              src={images.preview}
              alt=""
              unoptimized
              className={styles.preview}
            />
            <Cue zh={zh} />
          </>
        )}
        {scene === "audit" && (
          <Image
            src={images.audit}
            alt=""
            unoptimized
            className={styles.audit}
          />
        )}
        {scene === "cli" && (
          <div className={styles.terminal}>
            <Image src={terminal} alt="" unoptimized />
            <div className={styles.delivery}>
              <SquareTerminal /> Linux
              <span />
              <GlyphAndroid /> Pixel
            </div>
          </div>
        )}
      </div>
    </FeatureArt>
  );
}
