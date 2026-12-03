import { fireEvent, render, screen } from "@testing-library/react";

import {
  IosAppBanner,
  type IosAppBannerLabels,
} from "@/components/landing/mobile/IosAppBanner";
import { IOS_APP_STORE_URL, IOS_TESTFLIGHT_URL } from "@/lib/mobile-releases";

jest.mock("next/image", () => ({
  __esModule: true,
  default: (props: Record<string, unknown>) => {
    // eslint-disable-next-line @next/next/no-img-element
    return <img alt="" {...props} />;
  },
}));

const labels: IosAppBannerLabels = {
  title: "UniClipboard for iOS",
  subtitle: "Now on the US App Store",
  cta: "Install",
  fallbackPrefix: "Not using a US Apple Account?",
  fallbackCta: "Use TestFlight",
  dismiss: "Dismiss iOS app banner",
};

function mockNavigator(userAgent: string, platform = "", maxTouchPoints = 0) {
  Object.defineProperty(window.navigator, "userAgent", {
    value: userAgent,
    configurable: true,
  });
  Object.defineProperty(window.navigator, "platform", {
    value: platform,
    configurable: true,
  });
  Object.defineProperty(window.navigator, "maxTouchPoints", {
    value: maxTouchPoints,
    configurable: true,
  });
}

describe("IosAppBanner", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it("stays hidden on non-iOS devices", () => {
    mockNavigator(
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
      "MacIntel",
      0,
    );

    render(
      <IosAppBanner
        appStoreUrl={IOS_APP_STORE_URL}
        testFlightUrl={IOS_TESTFLIGHT_URL}
        labels={labels}
      />,
    );

    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
  });

  it("renders App Store primary link and TestFlight fallback on iPhone, and supports dismiss", () => {
    mockNavigator(
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)",
      "iPhone",
      5,
    );

    render(
      <IosAppBanner
        appStoreUrl={IOS_APP_STORE_URL}
        testFlightUrl={IOS_TESTFLIGHT_URL}
        labels={labels}
      />,
    );

    const installLink = screen.getByRole("link", { name: labels.cta });
    expect(installLink).toHaveAttribute("href", IOS_APP_STORE_URL);

    const fallbackLink = screen.getByRole("link", {
      name: labels.fallbackCta,
    });
    expect(fallbackLink).toHaveAttribute("href", IOS_TESTFLIGHT_URL);

    fireEvent.click(screen.getByRole("button", { name: labels.dismiss }));
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
  });

  it("detects iPadOS desktop-mode user agents", () => {
    mockNavigator(
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
      "MacIntel",
      5,
    );

    render(
      <IosAppBanner
        appStoreUrl={IOS_APP_STORE_URL}
        testFlightUrl={IOS_TESTFLIGHT_URL}
        labels={labels}
      />,
    );

    expect(screen.getByRole("complementary")).toBeInTheDocument();
  });
});
