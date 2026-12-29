import { act, fireEvent, render, screen } from "@testing-library/react";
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

  const featureMenu = {
    label: "Features",
    items: [{ href: "#actions", label: "Actions and plugins" }],
  };

  it("opens the homepage section links and restores focus on Escape", () => {
    render(<Navigation featureMenu={featureMenu} />);
    const trigger = screen.getByRole("button", { name: "Features" });
    fireEvent.click(trigger);
    const link = screen.getByRole("link", { name: "Actions and plugins" });
    expect(link).toHaveAttribute("href", "#actions");
    fireEvent.keyDown(link, { key: "Escape" });
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(trigger);
    fireEvent.click(screen.getByTestId("resources-trigger"));
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  describe("mobile navigation", () => {
    const originalMatchMedia = window.matchMedia;
    const media = new Map<string, EventTarget>();

    beforeEach(() => {
      window.matchMedia = jest.fn().mockImplementation((query: string) => {
        const target = new EventTarget();
        media.set(query, target);
        return target;
      });
    });

    afterEach(() => {
      window.matchMedia = originalMatchMedia;
      media.clear();
      document.body.style.overflow = "";
    });

    it("focuses the menu and returns focus to its toggle on Escape", () => {
      render(<Navigation />);
      const toggle = screen.getByTestId("menu-toggle");
      fireEvent.click(toggle);
      const dialog = screen.getByRole("dialog", { name: "menu" });
      expect(dialog).toHaveFocus();
      expect(dialog.querySelector('a[href="/download"]')).toHaveTextContent(
        "download",
      );
      fireEvent.keyDown(dialog, { key: "Escape" });
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(toggle).toHaveFocus();
      expect(toggle).toHaveAttribute("aria-expanded", "false");
    });

    it.each(["(min-width: 64rem)", "(orientation: landscape)"])(
      "releases the scroll lock when %s changes",
      (query) => {
        document.body.style.overflow = "auto";
        render(<Navigation />);
        fireEvent.click(screen.getByTestId("menu-toggle"));
        expect(document.body.style.overflow).toBe("hidden");
        act(() => {
          media.get(query)!.dispatchEvent(new Event("change"));
        });
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        expect(document.body.style.overflow).toBe("auto");
      },
    );

    it("dismisses the menu on a tap outside", () => {
      render(<Navigation />);
      fireEvent.click(screen.getByTestId("menu-toggle"));
      fireEvent.pointerDown(document.body);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(document.body.style.overflow).toBe("");
    });

    it("unlocks the page when jumping to a feature", () => {
      render(<Navigation featureMenu={featureMenu} />);
      fireEvent.click(screen.getByTestId("menu-toggle"));
      const dialog = screen.getByRole("dialog");
      fireEvent.click(dialog.querySelector("summary")!);
      fireEvent.click(dialog.querySelector('a[href="#actions"]')!);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(document.body.style.overflow).toBe("");
    });
  });
});
