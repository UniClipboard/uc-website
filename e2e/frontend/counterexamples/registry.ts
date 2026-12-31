// Each record is a reproducible failure. Expand widths into independent tests
// so a failure on one side of a breakpoint cannot hide its neighbours.
export type Rule =
  | "overlap"
  | "occluded"
  | "clipped"
  | "filename"
  | "collision"
  | "outside-header"
  | "disabled"
  | "contrast"
  | "focus";

export type Example = {
  id: string;
  site: "website" | "transfer";
  category:
    | "obstruction"
    | "truncation"
    | "responsive"
    | "interaction"
    | "accessibility";
  path: string;
  widths: number[];
  height?: number;
  dark?: boolean;
  state:
    | "page"
    | "language-trigger"
    | "languages"
    | "short-menu"
    | "file"
    | "limit"
    | "empty"
    | "pending"
    | "error"
    | "keyboard";
  target: string;
  rule: Rule;
  invariant: string;
};

const examples: Example[] = [
  {
    id: "UI-NAV-001",
    site: "website",
    category: "responsive",
    path: "/",
    widths: [639, 640, 641, 767, 768, 769, 1119, 1120, 1121],
    state: "page",
    target: "header nav",
    rule: "collision",
    invariant:
      "Every visible navigation control fits inside the pill without intersecting another control.",
  },
  {
    id: "UI-NAV-002",
    site: "website",
    category: "responsive",
    path: "/de",
    widths: [768, 1024, 1119, 1120, 1121],
    state: "page",
    target: "header nav",
    rule: "outside-header",
    invariant:
      "German navigation keeps the download action reachable. The old desktop bar overflowed by 258px at 768px.",
  },
  {
    id: "UI-NAV-003",
    site: "transfer",
    category: "responsive",
    path: "/",
    widths: [639, 640, 641],
    state: "page",
    target: ".transfer-bar",
    rule: "collision",
    invariant:
      "Transfer header actions stay inside the frame across its mobile breakpoint.",
  },
  {
    id: "UI-COVER-001",
    site: "website",
    category: "obstruction",
    path: "/",
    widths: [375, 1366],
    state: "page",
    target: "main h1",
    rule: "overlap",
    invariant: "The fixed navigation clears the hero heading.",
  },
  {
    id: "UI-COVER-002",
    site: "website",
    category: "obstruction",
    path: "/ar",
    widths: [320, 375],
    state: "languages",
    target: '[role="dialog"] button[aria-label]',
    rule: "occluded",
    invariant: "The RTL sheet close control remains visible and hit-testable.",
  },
  {
    id: "UI-COVER-003",
    site: "transfer",
    category: "obstruction",
    path: "/ar",
    widths: [375],
    state: "languages",
    target: ".transfer-lang-trigger",
    rule: "occluded",
    invariant: "The language dialog leaves the header close toggle reachable.",
  },
  {
    id: "UI-COVER-004",
    site: "website",
    category: "obstruction",
    path: "/de",
    widths: [667],
    height: 375,
    state: "short-menu",
    target: 'header [role="dialog"] a[href$="/download"]',
    rule: "occluded",
    invariant:
      "The last action remains reachable by scrolling the menu on short landscape screens.",
  },
  {
    id: "UI-TEXT-001",
    site: "website",
    category: "truncation",
    path: "/zh",
    widths: [320, 375],
    state: "page",
    target: "main h1",
    rule: "clipped",
    invariant: "The complete Chinese headline wraps without clipping.",
  },
  {
    id: "UI-TEXT-002",
    site: "website",
    category: "truncation",
    path: "/de",
    widths: [320, 375],
    state: "page",
    target: '#top a[data-testid="hero-download"]',
    rule: "clipped",
    invariant: "The German download label fits the call to action.",
  },
  {
    id: "UI-TEXT-003",
    site: "transfer",
    category: "truncation",
    path: "/send",
    widths: [320, 375],
    state: "file",
    target: ".try-chip-name",
    rule: "filename",
    invariant:
      "Long filenames keep an ellipsis, full accessible name and reachable remove button.",
  },
  {
    id: "UI-TEXT-004",
    site: "website",
    category: "truncation",
    path: "/pt-BR",
    widths: [1151, 1152, 1153],
    state: "language-trigger",
    target:
      'header [data-testid="language-trigger"] bdi:visible, header [data-testid="language-sheet-trigger"] span:visible',
    rule: "clipped",
    invariant:
      "The language switcher shows PT-BR or Português (Brasil) without clipping across the desktop breakpoint.",
  },
  {
    id: "UI-STATE-001",
    site: "transfer",
    category: "interaction",
    path: "/receive",
    widths: [320],
    state: "pending",
    target: ".try-code-start .try-btn",
    rule: "disabled",
    invariant:
      "Waiting for a code lookup blocks repeat submission and keeps the loading label visible.",
  },
  {
    id: "UI-STATE-002",
    site: "transfer",
    category: "interaction",
    path: "/ar/receive",
    widths: [375],
    state: "error",
    target: '[data-testid="try-code-error"]',
    rule: "clipped",
    invariant:
      "An expired code renders the complete linked RTL error and allows correction.",
  },
  {
    id: "UI-STATE-003",
    site: "transfer",
    category: "interaction",
    path: "/send",
    widths: [375],
    state: "limit",
    target: ".try-compose .try-btn",
    rule: "disabled",
    invariant: "Too many attachments disable Send until one is removed.",
  },
  {
    id: "UI-STATE-004",
    site: "website",
    category: "interaction",
    path: "/try",
    widths: [375],
    state: "empty",
    target: '.try-compose [role="alert"]',
    rule: "clipped",
    invariant:
      "Submitting an empty draft announces a visible hint and returns focus to the text field.",
  },
  {
    id: "UI-STATE-005",
    site: "transfer",
    category: "interaction",
    path: "/send",
    widths: [320],
    state: "empty",
    target: '.try-compose [role="alert"]',
    rule: "clipped",
    invariant: "An empty draft has readable feedback and recovers when typing.",
  },
  ...(["website", "transfer"] as const).flatMap((site): Example[] => [
    {
      id: site === "website" ? "UI-A11Y-001" : "UI-A11Y-002",
      site,
      category: "accessibility",
      path: site === "website" ? "/try" : "/send",
      widths: [375],
      dark: true,
      state: "page",
      target: ".try-compose .try-btn",
      rule: "contrast",
      invariant: "Send text passes the axe color-contrast rule in dark mode.",
    },
    {
      id: site === "website" ? "UI-A11Y-003" : "UI-A11Y-004",
      site,
      category: "accessibility",
      path: "/",
      widths: [1366],
      dark: true,
      state: "keyboard",
      target:
        site === "website"
          ? '[data-testid="language-trigger"]'
          : ".transfer-lang-trigger",
      rule: "focus",
      invariant:
        "Tab reaches the language trigger with a visible keyboard focus ring.",
    },
  ]),
];

const ids = new Set<string>();
for (const c of examples) {
  if (
    !/^UI-[A-Z0-9]+-\d{3}$/.test(c.id) ||
    ids.has(c.id) ||
    !c.widths.length ||
    new Set(c.widths).size !== c.widths.length ||
    !c.invariant.trim() ||
    !c.target.trim() ||
    !/^\/(?!\/)/.test(c.path)
  )
    throw Error("Invalid or duplicate counterexample " + c.id);
  ids.add(c.id);
}
for (const category of [
  "obstruction",
  "truncation",
  "responsive",
  "interaction",
  "accessibility",
])
  if (!examples.some((c) => c.category === category))
    throw Error("Missing P0 category " + category);
for (const state of [
  "pending",
  "error",
  "limit",
  "empty",
  "keyboard",
  "languages",
  "short-menu",
  "file",
])
  if (!examples.some((c) => c.state === state))
    throw Error("Missing P0 state " + state);

export const cases = examples.flatMap((example) =>
  example.widths.map((width) => ({
    ...example,
    key: example.id + "-" + width,
    width,
    height: example.height ?? (width >= 768 ? 900 : 812),
    severity: "P0" as const,
  })),
);
export type Case = (typeof cases)[number];

export function selectedCases(
  site = process.env.FRONTEND_SITE ?? "website",
  filter = process.env.FRONTEND_MODE === "cases"
    ? process.env.CASE_FILTER
    : undefined,
) {
  const selected = cases.filter(
    (c) => c.site === site && (!filter || c.id === filter || c.key === filter),
  );
  if (!selected.length)
    throw Error(`No counterexamples for ${site} ${filter ?? ""}`);
  return selected;
}
