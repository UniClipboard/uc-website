import { realpathSync } from "node:fs";
import { isAbsolute, relative } from "node:path";

import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Next resolves the project root but joins manifest paths against cwd.
// A Windows junction across drives makes the "relative" path absolute.
if (process.platform === "win32") {
  const cwd = process.cwd();
  const resolved = realpathSync(cwd);
  if (isAbsolute(relative(cwd, resolved))) process.chdir(resolved);
}

const STATIC_ASSET_PATTERN =
  "/((?!api/).*)\\.(jpg|jpeg|png|webp|avif|svg|ico|woff|woff2)";

// The /try page's tailcat wasm build. File names carry the pinned commit, so
// the files never change in place (see scripts/build-tailcat-wasm.sh).
const TAILCAT_ASSET_PATTERN = "/tailcat/:file*\\.(js|gz|wasm)";

const DOCS_ORIGIN =
  process.env.DOCS_ORIGIN ??
  (process.env.VERCEL_ENV === "preview"
    ? "https://preview.docs.uniclipboard.app"
    : "https://docs.uniclipboard.app");

const trySiteUrl = process.env.NEXT_PUBLIC_TRY_SITE_URL?.replace(/\/$/, "");
if (
  trySiteUrl &&
  trySiteUrl !== "https://try.uniclipboard.app" &&
  !/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(trySiteUrl)
) {
  throw new Error(
    "NEXT_PUBLIC_TRY_SITE_URL must be the approved try origin or a local test server",
  );
}

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["better-sqlite3", "@takumi-rs/core"],
  allowedDevOrigins: ["127.0.0.1"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
    ],
  },
  experimental: {
    optimizePackageImports: [
      "framer-motion",
      "lucide-react",
      "@radix-ui/react-slot",
      "next-intl",
      "react-markdown",
    ],
  },
  async headers() {
    const immutable = [
      {
        key: "Cache-Control",
        value: "public, max-age=31536000, immutable",
      },
    ];
    return [
      { source: STATIC_ASSET_PATTERN, headers: immutable },
      { source: TAILCAT_ASSET_PATTERN, headers: immutable },
    ];
  },
  async redirects() {
    return [
      {
        source: "/docs",
        destination: DOCS_ORIGIN,
        permanent: true,
      },
      {
        source: "/docs/:path*",
        destination: `${DOCS_ORIGIN}/:path*`,
        permanent: true,
      },
      {
        source: "/install.sh",
        destination:
          "https://cdn.jsdelivr.net/gh/UniClipboard/UniClipboard@main/scripts/install.sh",
        permanent: false,
      },
    ];
  },
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);
