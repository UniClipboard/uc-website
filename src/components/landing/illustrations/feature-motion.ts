import actionsEn from "./product/motion/actions-en.gif";
import actionsEnPoster from "./product/motion/actions-en.webp";
import actionsZh from "./product/motion/actions-zh.gif";
import actionsZhPoster from "./product/motion/actions-zh.webp";
import auditEn from "./product/motion/audit-en.gif";
import auditEnPoster from "./product/motion/audit-en.webp";
import auditZh from "./product/motion/audit-zh.gif";
import auditZhPoster from "./product/motion/audit-zh.webp";
import cli from "./product/motion/cli.gif";
import cliPoster from "./product/motion/cli.webp";
import cueEn from "./product/motion/cue-en.gif";
import cueEnPoster from "./product/motion/cue-en.webp";
import cueZh from "./product/motion/cue-zh.gif";
import cueZhPoster from "./product/motion/cue-zh.webp";
import historyEn from "./product/motion/history-en.gif";
import historyEnPoster from "./product/motion/history-en.webp";
import historyZh from "./product/motion/history-zh.gif";
import historyZhPoster from "./product/motion/history-zh.webp";
import stackEn from "./product/motion/stack-en.gif";
import stackEnPoster from "./product/motion/stack-en.webp";
import stackZh from "./product/motion/stack-zh.gif";
import stackZhPoster from "./product/motion/stack-zh.webp";
import syncEn from "./product/motion/sync-en.gif";
import syncEnPoster from "./product/motion/sync-en.webp";
import syncZh from "./product/motion/sync-zh.gif";
import syncZhPoster from "./product/motion/sync-zh.webp";

// Each GIF plays once. Posters match frame zero so scrolling never reveals
// the outcome before the action starts. The terminal is language-neutral.
export const featureMotion = {
  zh: {
    actions: { poster: actionsZhPoster.src, gif: actionsZh.src },
    audit: { poster: auditZhPoster.src, gif: auditZh.src },
    cli: { poster: cliPoster.src, gif: cli.src },
    cue: { poster: cueZhPoster.src, gif: cueZh.src },
    history: { poster: historyZhPoster.src, gif: historyZh.src },
    stack: { poster: stackZhPoster.src, gif: stackZh.src },
    sync: { poster: syncZhPoster.src, gif: syncZh.src },
  },
  en: {
    actions: { poster: actionsEnPoster.src, gif: actionsEn.src },
    audit: { poster: auditEnPoster.src, gif: auditEn.src },
    cli: { poster: cliPoster.src, gif: cli.src },
    cue: { poster: cueEnPoster.src, gif: cueEn.src },
    history: { poster: historyEnPoster.src, gif: historyEn.src },
    stack: { poster: stackEnPoster.src, gif: stackEn.src },
    sync: { poster: syncEnPoster.src, gif: syncEn.src },
  },
};
