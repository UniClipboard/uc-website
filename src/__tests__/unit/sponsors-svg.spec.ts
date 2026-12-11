/** @jest-environment node */

import {
  calculateSponsorsSvgHeight,
  escapeXml,
  fallbackColorFor,
  inlineSponsorAvatars,
  optimizeAvatarFetchUrl,
  parseSponsorsSvgTheme,
  renderSponsorsSvg,
  type SvgSponsorInput,
  truncateDisplayName,
} from "@/lib/sponsors-svg";

const SAMPLE_PNG_DATA_URI =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

describe("sponsors SVG generator", () => {
  describe("theme parsing and dual-theme palettes", () => {
    it("defaults to light theme unless explicitly dark", () => {
      expect(parseSponsorsSvgTheme(null)).toBe("light");
      expect(parseSponsorsSvgTheme(undefined)).toBe("light");
      expect(parseSponsorsSvgTheme("light")).toBe("light");
      expect(parseSponsorsSvgTheme("sepia")).toBe("light");
      expect(parseSponsorsSvgTheme("dark")).toBe("dark");
    });

    it("renders light theme palette with transparent background", () => {
      const svg = renderSponsorsSvg(
        [{ id: "1", name: "Alice", avatarDataUri: SAMPLE_PNG_DATA_URI }],
        "light",
      );

      expect(svg).toContain('viewBox="0 0 820 186"');
      expect(svg).not.toContain("<rect");
      expect(svg).toContain('fill="#0f172a"');
      expect(svg).toContain('fill="#64748b"');
      expect(svg).toContain('fill="#0891b2"');
      expect(svg).toContain('stroke="#e2e8f0"');
      expect(svg).toContain("SPONSORS");
      expect(svg).toContain("uniclipboard.app →");
      expect(svg).not.toContain("<script");
    });

    it("renders dark theme palette", () => {
      const svg = renderSponsorsSvg(
        [{ id: "1", name: "Alice", avatarDataUri: SAMPLE_PNG_DATA_URI }],
        "dark",
      );

      expect(svg).toContain('fill="#f0f6fc"');
      expect(svg).toContain('fill="#8b949e"');
      expect(svg).toContain('fill="#22d3ee"');
      expect(svg).toContain('stroke="#21262d"');
      expect(svg).toContain('stroke="#30363d"');
    });
  });

  describe("layout geometry and row centering", () => {
    it("computes height dynamically from row count", () => {
      expect(calculateSponsorsSvgHeight(0)).toBe(136);
      expect(calculateSponsorsSvgHeight(1)).toBe(62 + 1 * 88 + 36);
      expect(calculateSponsorsSvgHeight(6)).toBe(62 + 1 * 88 + 36);
      expect(calculateSponsorsSvgHeight(7)).toBe(62 + 2 * 88 + 36);
      expect(calculateSponsorsSvgHeight(13)).toBe(62 + 3 * 88 + 36);
    });

    it("centers a single sponsor horizontally at x=410, y=78", () => {
      const svg = renderSponsorsSvg(
        [{ id: "1", name: "Solo", avatarDataUri: SAMPLE_PNG_DATA_URI }],
        "light",
      );

      expect(svg).toContain('<circle cx="410" cy="78" r="24"/>');
      expect(svg).toContain('<circle cx="410" cy="78" r="26"');
      expect(svg).toContain('<circle cx="410" cy="78" r="23.5"');
      expect(svg).toContain('<text x="410" y="118"');
    });

    it("centers both full 6-item rows and partial trailing rows", () => {
      const sponsors: SvgSponsorInput[] = Array.from({ length: 8 }, (_, i) => ({
        id: String(i + 1),
        name: `User ${i + 1}`,
        avatarDataUri: SAMPLE_PNG_DATA_URI,
      }));

      const svg = renderSponsorsSvg(sponsors, "light");

      // 2 rows => 62 + 2 * 88 + 36 = 274
      expect(svg).toContain('viewBox="0 0 820 274"');
      expect(svg).toContain('y="260"'); // footer at height - 14

      // Row 0 (6 items): rowW = 5 * 122 = 610, x0 = (820 - 610) / 2 = 105
      const row0Xs = [105, 227, 349, 471, 593, 715];
      for (const x of row0Xs) {
        expect(svg).toContain(`<circle cx="${x}" cy="78" r="24"/>`);
      }

      // Row 1 (2 items): rowW = 1 * 122 = 122, x0 = (820 - 122) / 2 = 349, cy = 78 + 88 = 166
      expect(svg).toContain('<circle cx="349" cy="166" r="24"/>');
      expect(svg).toContain('<circle cx="471" cy="166" r="24"/>');
    });
  });

  describe("empty state", () => {
    it("renders an elegant empty state when there are 0 sponsors", () => {
      const svg = renderSponsorsSvg([], "light");

      expect(svg).toContain('viewBox="0 0 820 136"');
      expect(svg).toContain("SPONSORS");
      expect(svg).toContain("Be the first to sponsor Unic");
      expect(svg).toContain("uniclipboard.app →");
      expect(svg).not.toContain("<defs>");
      expect(svg).not.toContain("<image");
    });
  });

  describe("monogram fallback and avatar inlining", () => {
    it("renders deterministic colored circle and white initials when avatar is absent", () => {
      const svg = renderSponsorsSvg(
        [
          { id: "1", name: "Ada Lovelace" },
          { id: "2", name: "张三" },
        ],
        "light",
      );

      expect(svg).not.toContain("<image");
      expect(svg).toContain(`fill="${fallbackColorFor("Ada Lovelace")}"`);
      expect(svg).toContain(">AL</text>");
      expect(svg).toContain(`fill="${fallbackColorFor("张三")}"`);
      expect(svg).toContain(">张</text>");
    });

    it("adds s=96 thumbnail parameter for GitHub avatar URLs", () => {
      expect(
        optimizeAvatarFetchUrl(
          "https://avatars.githubusercontent.com/u/123?v=4",
        ),
      ).toBe("https://avatars.githubusercontent.com/u/123?v=4&s=96");
      expect(optimizeAvatarFetchUrl("https://example.com/a.png")).toBe(
        "https://example.com/a.png",
      );
    });

    it("inlines remote and local avatars and falls back cleanly on fetch errors", async () => {
      const pngBytes = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
      const webpBytes = Buffer.from("RIFFxxxxWEBP");

      const mockFetch = jest.fn(async (url: string) => {
        if (url.includes("ok-user")) {
          return new Response(pngBytes, {
            status: 200,
            headers: { "content-type": "image/png" },
          });
        }
        if (url.includes("svg-injection")) {
          return new Response("<svg><script>alert(1)</script></svg>", {
            status: 200,
            headers: { "content-type": "image/svg+xml" },
          });
        }
        if (url.includes("fail-500")) {
          return new Response("error", { status: 500 });
        }
        throw new Error("network timeout");
      });

      const loadLocalAvatar = jest.fn(async (id: string) => {
        if (id === "11111111-1111-1111-1111-111111111111") {
          return { data: webpBytes, mime: "image/webp" };
        }
        return null;
      });

      const resolved = await inlineSponsorAvatars(
        [
          {
            id: "1",
            name: "Remote OK",
            avatar: "https://avatars.githubusercontent.com/u/ok-user?v=4",
          },
          {
            id: "2",
            name: "Local Upload",
            avatar:
              "/api/sponsor-avatar/11111111-1111-1111-1111-111111111111?v=12345",
          },
          {
            id: "3",
            name: "Bad Mime",
            avatar: "https://example.com/svg-injection.svg",
          },
          {
            id: "4",
            name: "Server Error",
            avatar: "https://example.com/fail-500.png",
          },
          {
            id: "5",
            name: "Timed Out",
            avatar: "https://example.com/timeout.png",
          },
          {
            id: "6",
            name: "No Avatar",
          },
        ],
        {
          fetchImpl: mockFetch,
          loadLocalAvatar,
          timeoutMs: 500,
        },
      );

      expect(resolved[0].avatarDataUri).toBe(
        `data:image/png;base64,${pngBytes.toString("base64")}`,
      );
      expect(mockFetch).toHaveBeenCalledWith(
        "https://avatars.githubusercontent.com/u/ok-user?v=4&s=96",
        expect.any(AbortSignal),
      );

      expect(resolved[1].avatarDataUri).toBe(
        `data:image/webp;base64,${webpBytes.toString("base64")}`,
      );
      expect(loadLocalAvatar).toHaveBeenCalledWith(
        "11111111-1111-1111-1111-111111111111",
        "12345",
      );

      // Unsafe SVG MIME, HTTP 500, network error, and missing avatar all fall back.
      expect(resolved[2].avatarDataUri).toBeUndefined();
      expect(resolved[3].avatarDataUri).toBeUndefined();
      expect(resolved[4].avatarDataUri).toBeUndefined();
      expect(resolved[5].avatarDataUri).toBeUndefined();

      const svg = renderSponsorsSvg(resolved, "light");
      expect(svg).not.toContain("https://");
      expect(svg).toContain('href="data:image/png;base64,');
      expect(svg).toContain('href="data:image/webp;base64,');
      expect(svg).toContain(">BM</text>");
      expect(svg).toContain(">SE</text>");
      expect(svg).toContain(">TO</text>");
      expect(svg).toContain(">NA</text>");
    });
  });

  describe("XML escaping and long name truncation", () => {
    it("escapes XML special characters in names and initials", () => {
      expect(escapeXml(`A & B <tag> "q" 's'`)).toBe(
        "A &amp; B &lt;tag&gt; &quot;q&quot; &apos;s&apos;",
      );

      const svg = renderSponsorsSvg(
        [{ id: "1", name: `<Bob & "Co">` }],
        "light",
      );

      expect(svg).toContain("&lt;Bob &amp; &quot;Co&quot;&gt;");
      expect(svg).not.toContain("<Bob");
    });

    it("truncates overly long ASCII and CJK names with ellipsis", () => {
      const longAscii = truncateDisplayName("VeryLongSponsorNickname12345");
      expect(longAscii.endsWith("…")).toBe(true);
      expect(longAscii.length).toBeLessThan(
        "VeryLongSponsorNickname12345".length,
      );

      const longCjk = truncateDisplayName("这是一个非常非常长的中文赞助者昵称");
      expect(longCjk.endsWith("…")).toBe(true);
      expect(longCjk.length).toBeLessThan(
        "这是一个非常非常长的中文赞助者昵称".length,
      );

      expect(truncateDisplayName("Short")).toBe("Short");
    });
  });
});
