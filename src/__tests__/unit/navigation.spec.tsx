import { fireEvent, render, screen } from "@testing-library/react";
import type { AnchorHTMLAttributes } from "react";

import { Navigation } from "@/components/landing/Navigation";
import { localeMeta } from "@/i18n/locale-meta";
import { routing } from "@/i18n/routing";

const mockUseLocale = jest.fn();
jest.mock("next-intl", () => ({
  useLocale: () => mockUseLocale(),
  useTranslations: () => (key: string) => key,
}));

const replace = jest.fn();
jest.mock("../../i18n/navigation", () => ({
  Link: ({
    children,
    href,
    prefetch,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
    prefetch?: boolean;
  }) => (
    <a href={href} data-prefetch={prefetch ?? "auto"} {...props}>
      {children}
    </a>
  ),
  usePathname: () => "/",
  useRouter: () => ({ replace }),
}));

const setTheme = jest.fn();
jest.mock("next-themes", () => ({
  useTheme: () => ({ theme: "light", setTheme }),
}));

describe("Navigation", () => {
  beforeEach(() => {
    jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    replace.mockClear();
    setTheme.mockClear();
    mockUseLocale.mockReturnValue("en");
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // The language switcher is a searchable combobox; its trigger is labelled by
  // the (mocked, key-echoing) `languagePicker.label` message.
  const openLangMenu = async () => {
    fireEvent.click(screen.getByTestId("language-trigger"));
    return screen.findByRole("listbox");
  };

  it("renders the language switcher trigger and the theme toggle", () => {
    render(<Navigation />);

    expect(screen.getByTestId("language-trigger")).toHaveTextContent(
      localeMeta.en.nativeName,
    );
    expect(
      screen.getByRole("button", { name: "themeLight" }),
    ).toBeInTheDocument();
  });

  it("prefetches on pointer or keyboard intent and respects opt-outs", () => {
    render(<Navigation />);
    const changelog = screen.getByRole("link", { name: "changelog" });
    const sponsor = screen.getByRole("link", { name: "sponsor" });
    const transfer = screen.getByRole("link", { name: "try" });

    expect(changelog).toHaveAttribute("data-prefetch", "false");
    expect(sponsor).toHaveAttribute("data-prefetch", "false");
    fireEvent.pointerEnter(changelog);
    fireEvent.focus(sponsor);
    fireEvent.pointerEnter(transfer);
    expect(changelog).toHaveAttribute("data-prefetch", "auto");
    expect(sponsor).toHaveAttribute("data-prefetch", "auto");
    expect(transfer).toHaveAttribute("data-prefetch", "false");
  });

  it("reveals one option per routed locale once opened", async () => {
    render(<Navigation />);
    await openLangMenu();

    for (const locale of routing.locales) {
      expect(
        document.querySelector(`[data-locale="${locale}"]`),
      ).toHaveTextContent(localeMeta[locale].nativeName);
    }
  });

  it("switches to Russian from the language menu", async () => {
    render(<Navigation />);
    await openLangMenu();

    fireEvent.click(document.querySelector('[data-locale="ru"]')!);
    expect(replace).toHaveBeenCalledWith("/", { locale: "ru" });
  });

  it("switches to Chinese from the language menu", async () => {
    render(<Navigation />);
    await openLangMenu();

    fireEvent.click(document.querySelector('[data-locale="zh"]')!);
    expect(replace).toHaveBeenCalledWith("/", { locale: "zh" });
  });

  it("does not call replace when choosing the active locale", async () => {
    render(<Navigation />);
    await openLangMenu();

    fireEvent.click(document.querySelector('[data-locale="en"]')!);
    expect(replace).not.toHaveBeenCalled();
  });

  describe("mobile language sheet", () => {
    const openSheet = async () => {
      fireEvent.click(screen.getByTestId("language-sheet-trigger"));
      return screen.findByRole("dialog");
    };

    it("shows the current locale code on the header trigger", () => {
      render(<Navigation />);

      expect(screen.getByTestId("language-sheet-trigger")).toHaveTextContent(
        localeMeta.en.label,
      );
    });

    it("lists one row per routed locale once opened", async () => {
      render(<Navigation />);
      const sheet = await openSheet();

      for (const locale of routing.locales) {
        expect(
          sheet.querySelector(`[data-locale="${locale}"]`),
        ).toHaveTextContent(localeMeta[locale].nativeName);
      }
    });

    it("switches locale from a row", async () => {
      render(<Navigation />);
      const sheet = await openSheet();

      fireEvent.click(sheet.querySelector('[data-locale="ja"]')!);
      expect(replace).toHaveBeenCalledWith("/", { locale: "ja" });
    });

    it("does not call replace when choosing the active locale", async () => {
      render(<Navigation />);
      const sheet = await openSheet();

      fireEvent.click(sheet.querySelector('[data-locale="en"]')!);
      expect(replace).not.toHaveBeenCalled();
    });
  });

  it("keeps the article sections in locales without article content", () => {
    // Their hubs explain which languages the articles are available in.
    mockUseLocale.mockReturnValue("ru");
    render(<Navigation />);

    fireEvent.click(screen.getByTestId("resources-trigger"));

    expect(screen.getByRole("link", { name: /blog/i })).toHaveAttribute(
      "href",
      "/blog",
    );
    expect(screen.getByRole("link", { name: /compare/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /useCases/i })).toBeInTheDocument();
  });

  it("advances the theme one step in the system → light → dark cycle", () => {
    render(<Navigation />);

    fireEvent.click(screen.getByRole("button", { name: "themeLight" }));
    expect(setTheme).toHaveBeenCalledWith("dark");
  });

  it("links to the GitHub repository", () => {
    render(<Navigation />);

    const githubLink = screen.getByRole("link", { name: "github" });
    expect(githubLink).toHaveAttribute(
      "href",
      "https://github.com/UniClipboard/UniClipboard",
    );
  });

  it("links to the blog hub from the resources menu", () => {
    render(<Navigation />);

    fireEvent.click(screen.getByTestId("resources-trigger"));

    expect(screen.getByRole("link", { name: /blog/i })).toHaveAttribute(
      "href",
      "/blog",
    );
  });

  it("renders the download CTA inside the mobile menu", () => {
    render(<Navigation />);

    fireEvent.click(screen.getByTestId("menu-toggle"));
    const dialog = screen.getByRole("dialog");

    expect(dialog.querySelector('a[href="/download"]')).toHaveTextContent(
      "download",
    );
  });
});
