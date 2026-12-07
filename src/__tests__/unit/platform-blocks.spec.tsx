import { render, screen, waitFor } from "@testing-library/react";

import {
  type PlatformBlock,
  PlatformBlocks,
} from "@/components/download/PlatformBlocks";

const blocks: PlatformBlock[] = [
  {
    os: "mac",
    label: "macOS",
    description: "Download for macOS",
    items: [],
  },
  {
    os: "win",
    label: "Windows",
    description: "Download for Windows",
    items: [],
  },
  {
    os: "linux",
    label: "Linux",
    description: "Download for Linux",
    items: [],
  },
];

const labels = {
  detected: "Detected",
  downloadAction: "Download",
  noDownloads: "No downloads",
  downloadsUnavailable: "Installer links could not be loaded",
  copy: "Copy",
  copied: "Copied",
  fallback: "All releases",
  versionPrefix: "Version",
};

describe("PlatformBlocks", () => {
  beforeEach(() => {
    Object.defineProperty(window.navigator, "platform", {
      configurable: true,
      value: "Win32",
    });
    Object.defineProperty(window.navigator, "userAgent", {
      configurable: true,
      value: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    });
  });

  it("renders all platforms in the matrix and highlights the detected platform", async () => {
    render(
      <PlatformBlocks
        blocks={blocks}
        labels={labels}
        version="1.0.0"
        fallbackUrl="https://example.com/releases"
      />,
    );

    expect(screen.getByText("Download for macOS")).toBeInTheDocument();
    expect(screen.getByText("Download for Windows")).toBeInTheDocument();
    expect(screen.getByText("Download for Linux")).toBeInTheDocument();

    const winCard = document.querySelector('[data-platform="win"]');
    const macCard = document.querySelector('[data-platform="mac"]');

    await waitFor(() =>
      expect(winCard).toHaveAttribute("data-detected", "true"),
    );
    expect(winCard).toHaveTextContent("Detected");
    expect(macCard).not.toHaveAttribute("data-detected");
  });

  it("points at the release page instead of claiming there is no release when the feed failed", async () => {
    render(
      <PlatformBlocks
        blocks={blocks}
        labels={labels}
        version={null}
        fallbackUrl="https://github.com/uniclipboard/uniclipboard/releases/latest"
      />,
    );

    const winCard = document.querySelector('[data-platform="win"]');
    expect(winCard).toHaveTextContent("Installer links could not be loaded");
    expect(winCard).not.toHaveTextContent("No downloads");
    expect(winCard).not.toHaveTextContent(/Version v/);
    const links = screen.getAllByRole("link", { name: /All releases/ });
    expect(links.length).toBeGreaterThan(0);
    expect(links[0]).toHaveAttribute(
      "href",
      "https://github.com/uniclipboard/uniclipboard/releases/latest",
    );
  });

  it("lists the release installers with their version when the feed is available", () => {
    render(
      <PlatformBlocks
        blocks={[
          {
            os: "win",
            label: "Windows",
            description: "Download for Windows",
            items: [
              {
                arch: "x64",
                ext: ".exe",
                url: "https://release.uniclipboard.app/artifacts/v0.19.4/UniClipboard_0.19.4_x64-setup.exe",
              },
            ],
          },
        ]}
        labels={labels}
        version="0.19.4"
        fallbackUrl="https://github.com/UniClipboard/UniClipboard/releases/tag/v0.19.4"
      />,
    );

    const winCard = document.querySelector('[data-platform="win"]');
    expect(winCard).toHaveTextContent("Version v0.19.4");
    expect(winCard).not.toHaveTextContent(
      "Installer links could not be loaded",
    );
    expect(screen.getByRole("link", { name: /x64/ })).toHaveAttribute(
      "href",
      "https://release.uniclipboard.app/artifacts/v0.19.4/UniClipboard_0.19.4_x64-setup.exe",
    );
  });

  it("renders the CLI install card with copyable commands", () => {
    render(
      <PlatformBlocks
        blocks={[
          {
            os: "cli",
            label: "CLI",
            description: "Headless unic CLI",
            items: [],
            installLabel: "Install globally via npm",
            installCommand: "npm install -g @uniclipboard/cli",
            cliExamplesLabel: "Quick commands",
            cliExamples: ["unic recv 482913"],
            scriptSourceLabel: "View CLI source",
            scriptSourceUrl:
              "https://github.com/UniClipboard/UniClipboard/tree/main/app/service",
          },
        ]}
        labels={labels}
        version="0.19.4"
        fallbackUrl="https://github.com/UniClipboard/UniClipboard/releases"
      />,
    );

    const cliCard = document.querySelector('[data-platform="cli"]');
    expect(cliCard).toHaveTextContent("npm install -g @uniclipboard/cli");
    expect(cliCard).toHaveTextContent("unic recv 482913");
    expect(
      screen.getByRole("link", { name: /View CLI source/ }),
    ).toHaveAttribute(
      "href",
      "https://github.com/UniClipboard/UniClipboard/tree/main/app/service",
    );
  });
});
