import { fireEvent, render, screen, within } from "@testing-library/react";

import {
  type PlatformBlock,
  PlatformBlocks,
} from "@/components/download/PlatformBlocks";

import { downloadPage as labels } from "../../../messages/en.json";

const windows: PlatformBlock = {
  os: "win",
  label: "Windows",
  title: "Windows installer",
  description: "Windows 10 or Windows 11",
  downloadLabel: "Download for Windows",
  otherLabel: "More downloads for Windows",
  version: "2.8.1",
  releaseUrl:
    "https://github.com/UniClipboard/UniClipboard/releases/tag/v2.8.1",
  items: [
    {
      arch: "x64 Portable",
      ext: ".zip",
      url: "https://example.com/portable.zip",
      hint: labels.direct.winPortableHint,
    },
    {
      arch: "x64",
      ext: ".exe",
      url: "https://example.com/x64.exe",
      recommended: true,
    },
    { arch: "ARM64", ext: ".exe", url: "https://example.com/arm64.exe" },
  ],
};

const linux: PlatformBlock = {
  os: "linux",
  label: "Linux",
  title: "Linux installer",
  description: labels.direct.blockLinuxDescription,
  items: [],
};

const cli: PlatformBlock = {
  os: "cli",
  label: "CLI",
  title: labels.installer.cliTitle,
  description: labels.direct.blockCliDescription,
  items: [],
};

function renderPlatforms(blocks: PlatformBlock[] = [windows, linux, cli]) {
  return render(
    <PlatformBlocks
      blocks={blocks}
      labels={labels}
      appStoreUrl="https://apps.apple.com/us/app/uniclipboard/id6770294629"
      testFlightUrl="https://testflight.apple.com/join/nyNQ8dQe"
    />,
  );
}

describe("PlatformBlocks", () => {
  beforeEach(() => {
    jest.spyOn(navigator, "platform", "get").mockReturnValue("Linux x86_64");
    jest
      .spyOn(navigator, "userAgent", "get")
      .mockReturnValue("Mozilla/5.0 (X11; Linux x86_64)");
    window.history.replaceState(null, "", "/download?ref=home");
  });

  afterEach(() => {
    jest.restoreAllMocks();
    window.history.replaceState(null, "", "/");
  });

  it("selects the detected system and links its tab to the active panel", () => {
    renderPlatforms();
    const panel = screen.getByRole("tabpanel", { name: "Linux" });
    const tab = screen.getByRole("tab", { selected: true });
    expect(screen.getAllByRole("tab")).toHaveLength(3);
    expect(tab).toHaveAccessibleName("Linux");
    expect(tab).toHaveAttribute("aria-controls", panel.id);
    expect(panel).toHaveAttribute("data-active", "true");
    expect(panel).toHaveAttribute("data-detected", "true");
    expect(screen.getByRole("tab", { name: "Windows" })).toHaveAttribute(
      "tabindex",
      "-1",
    );
    expect(window.location.hash).toBe("");
  });

  it("honors a shared link, preserves query parameters and follows history changes", () => {
    window.history.replaceState(null, "", "#platform-win");
    renderPlatforms();
    const selected = () => screen.getByRole("tab", { selected: true });
    expect(selected()).toHaveAccessibleName("Windows");
    expect(
      screen.getByRole("tabpanel", { name: "Windows" }),
    ).not.toHaveAttribute("data-detected");

    fireEvent.click(screen.getByRole("tab", { name: "CLI" }));
    expect(selected()).toHaveAccessibleName("CLI");
    expect(window.location.hash).toBe("#platform-cli");
    expect(window.location.search).toBe("?ref=home");

    window.history.replaceState(null, "", "#platform-win");
    fireEvent(window, new PopStateEvent("popstate"));
    expect(selected()).toHaveAccessibleName("Windows");

    window.history.replaceState(null, "", "#direct");
    fireEvent(window, new HashChangeEvent("hashchange"));
    expect(selected()).toHaveAccessibleName("Linux");
  });

  it("keeps package managers and the release fallback available if the feed fails", () => {
    const fallback =
      "https://github.com/UniClipboard/UniClipboard/releases/latest";
    renderPlatforms([
      { ...windows, version: null, items: [], releaseUrl: fallback },
    ]);
    const panel = screen.getByRole("tabpanel");
    expect(panel).toHaveTextContent(labels.direct.downloadsUnavailable);
    expect(panel).not.toHaveTextContent("v2.8.1");
    expect(
      within(panel).getByRole("link", { name: labels.hero.openLatest }),
    ).toHaveAttribute("href", fallback);
    expect(panel).toHaveTextContent("winget install UniClipboard.UniClipboard");
    fireEvent.click(within(panel).getByRole("button", { name: "Scoop" }));
    expect(panel).toHaveTextContent("scoop install uniclipboard");
  });

  it("prefers the recommended installer and switches the link and hint with the package", () => {
    renderPlatforms([windows]);
    const panel = screen.getByRole("tabpanel");
    const select = screen.getByRole("combobox", {
      name: labels.installer.selectPackage,
    });
    const download = screen.getByRole("link", { name: /Download for Windows/ });
    expect(panel).toHaveTextContent("v2.8.1");
    expect(download).toHaveAttribute("href", "https://example.com/x64.exe");
    expect(panel).toHaveTextContent(labels.hero.badgeSignedWin);

    fireEvent.change(select, {
      target: { value: "https://example.com/arm64.exe" },
    });
    expect(download).toHaveAccessibleName(/ARM64/);
    expect(download).toHaveAttribute("href", "https://example.com/arm64.exe");

    fireEvent.change(select, {
      target: { value: "https://example.com/portable.zip" },
    });
    expect(download).toHaveAttribute(
      "href",
      "https://example.com/portable.zip",
    );
    expect(panel).toHaveTextContent(labels.direct.winPortableHint);
    expect(panel).not.toHaveTextContent(labels.hero.badgeSignedWin);
  });

  it("keeps the Android device guide, selected APK and download link in sync", () => {
    const items = ["arm64-v8a", "armeabi-v7a", "x86_64"].map((arch) => ({
      arch,
      ext: ".apk",
      url: `https://example.com/unic-${arch}.apk`,
    }));
    renderPlatforms([
      {
        os: "android",
        label: "Android",
        title: labels.installer.androidTitle,
        description: labels.direct.blockAndroidDescription,
        downloadLabel: "Download for Android",
        otherLabel: "Other versions",
        items,
      },
    ]);
    const download = screen.getByRole("link", { name: /Download for Android/ });
    const selection = screen.getByRole("combobox");
    expect(download).toHaveAttribute("href", items[0].url);

    for (const [name, item] of [
      [/Fire TV Stick 4K Max/, items[1]],
      [/Chromebook/, items[2]],
    ] as const) {
      const option = screen.getByRole("button", { name });
      fireEvent.click(option);
      expect(option).toHaveAttribute("aria-pressed", "true");
      expect(download).toHaveAttribute("href", item.url);
      expect(selection).toHaveValue(item.url);
    }
    fireEvent.change(selection, { target: { value: items[0].url } });
    expect(screen.getByRole("button", { pressed: true })).toHaveTextContent(
      "arm64-v8a",
    );
  });

  it("shows the CLI install command and first-run setup alongside the source link", () => {
    renderPlatforms([cli]);
    expect(
      screen.getByText("npm install -g @uniclipboard/cli"),
    ).toBeInTheDocument();
    expect(screen.getByText("unic init")).toBeInTheDocument();
    expect(
      screen.getAllByRole("button", { name: labels.pkg.copy }),
    ).toHaveLength(2);
    expect(
      screen.getByRole("link", { name: labels.direct.cliSourceLabel }),
    ).toHaveAttribute(
      "href",
      "https://github.com/UniClipboard/UniClipboard/tree/main/app/service",
    );
  });
});
