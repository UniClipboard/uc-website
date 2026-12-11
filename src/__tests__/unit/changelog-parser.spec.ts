import {
  classifySectionTone,
  parseAndroidStableJson,
  parseIosStableJson,
  parseStableJson,
  splitNotesByLocale,
  summarizeNotes,
} from "@/lib/changelog-parser";
import { IOS_APP_STORE_URL } from "@/lib/mobile-releases";

describe("splitNotesByLocale", () => {
  it("splits notes by the <!-- zh --> marker", () => {
    const result = splitNotesByLocale(
      "## 1.0.0\n\n- english one\n\n<!-- zh -->\n\n## 1.0.0\n\n- 中文一",
    );
    expect(result.en).toContain("english one");
    expect(result.zh).toContain("中文一");
    expect(result.en).not.toContain("中文一");
    expect(result.zh).not.toContain("english one");
  });

  it("falls back to using the same notes for both locales when marker missing", () => {
    const result = splitNotesByLocale("## 1.0.0\n\n- english only");
    expect(result.en).toBe(result.zh);
    expect(result.en).toContain("english only");
  });

  it("is case-insensitive and tolerant of whitespace inside the marker", () => {
    const result = splitNotesByLocale(
      "english side\n<!--   ZH  -->\nchinese side",
    );
    expect(result.en).toBe("english side");
    expect(result.zh).toBe("chinese side");
  });
});

describe("parseStableJson", () => {
  const valid = {
    version: "0.6.0",
    notes:
      "## 0.6.0\n\n### Features\n\n- en feat\n\n<!-- zh -->\n\n## 0.6.0\n\n### Features\n\n- 中文功能",
    pub_date: "2026-05-02T17:35:00Z",
    platforms: {
      "darwin-aarch64": {
        signature: "sig",
        url: "https://example.com/UniClipboard_aarch64-apple-darwin.app.tar.gz",
      },
      "windows-x86_64": {
        signature: "sig",
        url: "https://example.com/UniClipboard_0.6.0_x64-setup.exe",
      },
    },
  };

  it("parses a valid payload and exposes locale-split notes", () => {
    const parsed = parseStableJson(valid);
    expect(parsed.version).toBe("0.6.0");
    expect(parsed.pubDate).toBeInstanceOf(Date);
    expect(parsed.pubDate.getUTCFullYear()).toBe(2026);
    expect(parsed.notesEn).toContain("en feat");
    expect(parsed.notesZh).toContain("中文功能");
    expect(parsed.assets).toHaveLength(2);
    expect(parsed.platforms["darwin-aarch64"].url).toContain(
      "darwin.app.tar.gz",
    );
  });

  it("rejects payloads missing required fields", () => {
    expect(() => parseStableJson({ version: "1.0.0" })).toThrow();
  });

  it("rejects payloads with invalid pub_date", () => {
    expect(() => parseStableJson({ ...valid, pub_date: "not-a-date" })).toThrow(
      /pub_date/i,
    );
  });

  it("prefers changelog.{en,zh} over single-build notes when present", () => {
    const parsed = parseStableJson({
      ...valid,
      changelog: {
        en: "## v0.6.0\n\n### Features\n\n- aggregated en",
        zh: "## v0.6.0\n\n### 新功能\n\n- 汇总中文",
      },
    });
    expect(parsed.notesEn).toContain("aggregated en");
    expect(parsed.notesEn).not.toContain("en feat");
    expect(parsed.notesZh).toContain("汇总中文");
    expect(parsed.notesZh).not.toContain("中文功能");
  });
});

describe("parseAndroidStableJson", () => {
  const baseAndroid = {
    product: "android",
    channel: "stable",
    version: "3.5.0",
    buildNumber: "238",
    pub_date: "2026-12-10T08:00:00Z",
    notes: { en: "Single build EN", zh: "单构建 ZH" },
    artifacts: [
      {
        architecture: "arm64-v8a",
        format: "apk",
        filename: "UniClipboard-3.5.0-arm64-v8a.apk",
        downloadUrl:
          "https://release.uniclipboard.app/artifacts/android/3.5.0/build.238/UniClipboard-3.5.0-arm64-v8a.apk",
      },
    ],
  };

  it("prefers changelog.{en,zh} and maps APK artifacts", () => {
    const parsed = parseAndroidStableJson({
      ...baseAndroid,
      changelog: {
        en: "## v3.5.0\n\n### Features\n\n- android agg en",
        zh: "## v3.5.0\n\n### 新功能\n\n- 安卓汇总",
      },
    });
    expect(parsed.version).toBe("3.5.0");
    expect(parsed.notesEn).toContain("android agg en");
    expect(parsed.notesZh).toContain("安卓汇总");
    expect(parsed.platforms["android-arm64-v8a"]?.url).toContain(
      "UniClipboard-3.5.0-arm64-v8a.apk",
    );
  });

  it("falls back to notes.{en,zh} when changelog is absent", () => {
    const parsed = parseAndroidStableJson(baseAndroid);
    expect(parsed.notesEn).toBe("Single build EN");
    expect(parsed.notesZh).toBe("单构建 ZH");
  });
});

describe("parseIosStableJson", () => {
  const validIos = {
    product: "ios",
    channel: "stable",
    version: "3.5.0",
    buildNumber: "238",
    identity: "3.5.0-build.238",
    testflightBuildId: "asc-build-238",
    expired: false,
    storeState: "registered",
    publicAvailability: "unverified",
    pub_date: "2026-12-10T08:00:00.000Z",
    changelog: {
      en: "## v3.5.0\n\n### Features\n\n- Unified transfer center (#2792, v3.4.0 build 234)",
      zh: "## v3.5.0\n\n### 新功能\n\n- 统一传输中心 (#2792, v3.4.0 build 234)",
    },
  };

  it("parses valid iOS stable feed using changelog.{en,zh} and App Store URL", () => {
    const parsed = parseIosStableJson(validIos);
    expect(parsed.version).toBe("3.5.0");
    expect(parsed.pubDate).toBeInstanceOf(Date);
    expect(parsed.notesEn).toContain("Unified transfer center");
    expect(parsed.notesZh).toContain("统一传输中心");
    expect(parsed.platforms).toEqual({
      "ios-appstore": { url: IOS_APP_STORE_URL },
    });
    expect(parsed.assets).toEqual([
      { key: "ios-appstore", url: IOS_APP_STORE_URL },
    ]);
  });

  it("rejects iOS feed missing changelog instead of falling back to single-build notes", () => {
    const withoutChangelog = { ...validIos } as Record<string, unknown>;
    delete withoutChangelog.changelog;
    expect(() => parseIosStableJson(withoutChangelog)).toThrow();
    expect(() =>
      parseIosStableJson({ ...validIos, changelog: { en: "  ", zh: "中文" } }),
    ).toThrow();
  });

  it("rejects invalid pub_date or wrong product/channel", () => {
    expect(() =>
      parseIosStableJson({ ...validIos, pub_date: "not-a-date" }),
    ).toThrow(/pub_date/i);
    expect(() =>
      parseIosStableJson({ ...validIos, channel: "alpha" }),
    ).toThrow();
    expect(() =>
      parseIosStableJson({ ...validIos, product: "android" }),
    ).toThrow();
  });
});

describe("summarizeNotes", () => {
  it("extracts sections by ### headings and counts list items", () => {
    const summary = summarizeNotes(
      "## 0.6.0\n\n### Breaking Changes\n\n- one\n\n### Features\n\n- a\n- b\n- c\n\n### Fixes\n\n- x\n- y",
    );
    expect(summary.versionHeading).toBe("0.6.0");
    expect(summary.sections.map((s) => s.title)).toEqual([
      "Breaking Changes",
      "Features",
      "Fixes",
    ]);
    expect(summary.sections.map((s) => s.itemCount)).toEqual([1, 3, 2]);
  });

  it("handles notes without a version heading", () => {
    const summary = summarizeNotes("### Fixes\n\n- a\n- b");
    expect(summary.versionHeading).toBeNull();
    expect(summary.sections).toHaveLength(1);
    expect(summary.sections[0].itemCount).toBe(2);
  });
});

describe("classifySectionTone", () => {
  it.each([
    ["Breaking Changes", "breaking"],
    ["破坏性变更", "breaking"],
    ["Features", "feature"],
    ["新增功能", "feature"],
    ["新功能", "feature"],
    ["Fixes", "fix"],
    ["Bug Fixes", "fix"],
    ["修复", "fix"],
    ["Notes", "neutral"],
  ] as const)("classifies %s as %s", (title, expected) => {
    expect(classifySectionTone(title)).toBe(expected);
  });
});
