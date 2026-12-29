// Preloaded only in the website test builds. Keep Next's normal fetch/cache
// pipeline and give its underlying HTTP client the same responses in both trees.
const network = globalThis.fetch;
const origin = "https://release.uniclipboard.app";
const release = {
  version: "9.8.7",
  buildNumber: "1",
  pub_date: "2026-05-04T00:00:00Z",
};
const fixtures = new Map([
  [
    "https://api.github.com/repos/UniClipboard/UniClipboard",
    { stargazers_count: 2345 },
  ],
  [
    origin + "/android/stable.json",
    {
      version: release.version,
      tagName: "v9.8.7",
      assets: [{ name: "Unic-arm64-v8a.apk" }],
    },
  ],
  [origin + "/v1/desktop/stable.json", { ...release, product: "desktop" }],
  [
    origin + "/artifacts/desktop/9.8.7/build.1/release-manifest.json",
    {
      product: "desktop",
      version: release.version,
      build_number: 1,
      artifacts: [
        ["darwin-arm64", "dmg"],
        ["darwin-amd64", "dmg"],
        ["windows-amd64", "setup.exe"],
        ["windows-arm64", "portable.zip"],
        ["linux-amd64", "AppImage"],
        ["linux-arm64", "deb"],
      ].map(([target, format]) => ({
        target,
        format,
        file: `Unic-${target}.${format}`,
        updater: false,
      })),
    },
  ],
  [
    origin + "/v1/android/stable.json",
    {
      ...release,
      product: "android",
      artifacts: ["arm64-v8a", "armeabi-v7a", "x86_64", "universal"].map(
        (architecture) => {
          const filename = `Unic-${architecture}.apk`;
          return {
            architecture,
            format: "apk",
            filename,
            downloadUrl: `${origin}/artifacts/android/9.8.7/build.1/${filename}`,
          };
        },
      ),
    },
  ],
]);

globalThis.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : (input.url ?? input.href);
  if (fixtures.has(url)) return Response.json(fixtures.get(url));
  return network(input, init);
};
