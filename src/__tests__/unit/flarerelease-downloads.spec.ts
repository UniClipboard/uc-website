/**
 * @jest-environment node
 */
import {
  DESKTOP_STABLE_FEED_URL,
  getDesktopStableVersion,
  RELEASES_CACHE_TAG,
} from "@/lib/release-feed/flarerelease-downloads";

describe("getDesktopStableVersion", () => {
  const originalFetch = global.fetch;
  const originalOrigin = process.env.FLARERELEASE_FEED_ORIGIN;

  afterEach(() => {
    global.fetch = originalFetch;
    if (originalOrigin === undefined) {
      delete process.env.FLARERELEASE_FEED_ORIGIN;
    } else {
      process.env.FLARERELEASE_FEED_ORIGIN = originalOrigin;
    }
    jest.restoreAllMocks();
  });

  it("reads the v1 desktop stable feed with the shared changelog cache tag", async () => {
    delete process.env.FLARERELEASE_FEED_ORIGIN;
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        product: "desktop",
        version: "2.6.0",
        buildNumber: "7",
        pub_date: "2026-12-19T14:36:03Z",
      }),
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    const version = await getDesktopStableVersion();

    expect(version).toBe("2.6.0");
    expect(fetchMock).toHaveBeenCalledWith(
      DESKTOP_STABLE_FEED_URL,
      expect.objectContaining({
        next: { revalidate: 3600, tags: [RELEASES_CACHE_TAG] },
        headers: { accept: "application/json" },
      }),
    );
  });

  it("respects FLARERELEASE_FEED_ORIGIN for loopback test feeds", async () => {
    process.env.FLARERELEASE_FEED_ORIGIN = "http://127.0.0.1:3389";
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        product: "desktop",
        version: "99.8.7",
        buildNumber: "1",
      }),
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    const version = await getDesktopStableVersion();

    expect(version).toBe("99.8.7");
    expect(fetchMock).toHaveBeenCalledWith(
      "http://127.0.0.1:3389/v1/desktop/stable.json",
      expect.any(Object),
    );
  });

  it("returns null on HTTP error, invalid schema, or network error", async () => {
    const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});

    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 503,
    }) as unknown as typeof fetch;
    await expect(getDesktopStableVersion()).resolves.toBeNull();

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ product: "android", version: "3.7.0" }),
    }) as unknown as typeof fetch;
    await expect(getDesktopStableVersion()).resolves.toBeNull();

    global.fetch = jest
      .fn()
      .mockRejectedValue(new Error("network down")) as unknown as typeof fetch;
    await expect(getDesktopStableVersion()).resolves.toBeNull();

    expect(warnSpy).toHaveBeenCalledTimes(3);
  });
});
