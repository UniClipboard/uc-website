export const transfer = process.env.FRONTEND_SITE === "transfer";
export const referencePort = transfer ? "39331" : "39330";
export const homepages = ["/", "/zh", "/ar"];
export const paths = transfer
  ? ["/", "/send", "/receive", "/zh", "/ar/receive"]
  : [
      ...homepages,
      "/download",
      "/sponsor",
      "/blog",
      "/blog/language-fixture",
      "/compare",
      "/compare/maccy",
      "/use-cases",
      "/use-cases/mac-to-windows-clipboard",
      "/changelog",
      "/changelog/9.8.7",
      "/privacy",
      "/terms",
      "/try",
    ];
export const profiles = {
  mobile: { width: 375, height: 812, colorScheme: "light" },
  desktop: { width: 1366, height: 900, colorScheme: "dark" },
} as const;
