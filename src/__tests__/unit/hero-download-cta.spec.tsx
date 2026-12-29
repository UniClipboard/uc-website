import { render, screen } from "@testing-library/react";

import { HeroDownloadCta } from "@/components/landing/HeroDownloadCta";
import { IOS_APP_STORE_URL, IOS_TESTFLIGHT_URL } from "@/lib/mobile-releases";

jest.mock("../../i18n/intent-link", () => ({ Link: "a" }));

const props = {
  defaultLabel: "Download",
  desktopLabels: {
    mac: "Download for Mac",
    win: "Download for Windows",
    linux: "Download for Linux",
  },
  iosLabel: "Open App Store",
  iosHref: IOS_APP_STORE_URL,
  iosFallbackPrefix: "Outside the US?",
  iosFallbackLabel: "Use TestFlight",
  iosFallbackHref: IOS_TESTFLIGHT_URL,
  androidLabel: "Download Android",
  androidUrl: "https://example.org/download.apk",
};

function mockNavigator(
  userAgent: string,
  platform: string,
  maxTouchPoints = 0,
) {
  jest.spyOn(window, "navigator", "get").mockReturnValue(
    Object.create(window.navigator, {
      userAgent: { value: userAgent },
      platform: { value: platform },
      maxTouchPoints: { value: maxTouchPoints },
    }),
  );
}

describe("HeroDownloadCta", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each([
    ["Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)", "iPhone"],
    ["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", "MacIntel"],
  ])(
    "offers App Store and TestFlight together on %s",
    (userAgent, platform) => {
      mockNavigator(userAgent, platform, 5);
      render(<HeroDownloadCta {...props} />);
      expect(
        screen.getByRole("link", { name: props.iosLabel }),
      ).toHaveAttribute("href", IOS_APP_STORE_URL);
      expect(
        screen.getByRole("link", { name: props.iosFallbackLabel }),
      ).toHaveAttribute("href", IOS_TESTFLIGHT_URL);
    },
  );

  it.each([
    ["MacIntel", props.desktopLabels.mac, "/download#platform-mac"],
    ["Win32", props.desktopLabels.win, "/download#platform-win"],
    ["Linux x86_64", props.desktopLabels.linux, "/download#platform-linux"],
    ["Unknown", props.defaultLabel, "/download"],
  ])("routes %s to the relevant download", (platform, label, href) => {
    mockNavigator("Mozilla/5.0", platform);
    render(<HeroDownloadCta {...props} />);
    const link = screen.getByRole("link");
    expect(link).toHaveTextContent(label);
    expect(link).toHaveAttribute("href", href);
  });

  it("offers the APK on Android", () => {
    mockNavigator("Mozilla/5.0 (Linux; Android 14)", "Linux armv8l", 5);
    render(<HeroDownloadCta {...props} />);
    expect(screen.getByRole("link")).toHaveAttribute("href", props.androidUrl);
  });
});
