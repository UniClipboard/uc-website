import { clerkMiddleware } from "@clerk/nextjs/server";
import {
  type NextFetchEvent,
  type NextRequest,
  NextResponse,
} from "next/server";
import createIntlMiddleware from "next-intl/middleware";

import { routing } from "./i18n/routing";
import { isArticleLocale } from "./lib/article-locales";
import { acceptsMarkdown } from "./lib/markdown-negotiation";
import { tryPathFor, trySiteUrl } from "./lib/try-site";

const intlMiddleware = createIntlMiddleware(routing);

// Derived from `routing.locales` rather than spelled out, so a new locale can
// never silently miss the admin canonicalization below and fall through to
// intl routing.
const LOCALE_ALT = routing.locales.join("|");

const ADMIN_PATH_REGEX = new RegExp(`^/(?:(?:${LOCALE_ALT})/)?admin(?:/|$)`);
const LOCALE_ADMIN_REGEX = new RegExp(`^/(?:${LOCALE_ALT})(/admin(?:/.*)?)$`);
const ADMIN_API_REGEX = /^\/api\/admin(?:\/|$)/;
const PUBLIC_ADMIN_REGEX = /^\/admin\/(?:sign-in|forbidden)(?:\/|$)/;

const isAdminRoute = (path: string) =>
  ADMIN_API_REGEX.test(path) || ADMIN_PATH_REGEX.test(path);

const adminMiddleware = clerkMiddleware(async (auth, req: NextRequest) => {
  const path = req.nextUrl.pathname;

  // 1) /api/admin/* — userId check only; email allowlist enforced in route handlers
  if (ADMIN_API_REGEX.test(path)) {
    const session = await auth();
    if (!session.userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }
    return NextResponse.next();
  }

  // 2) /admin/* and /[locale]/admin/* — canonicalize URL, then rewrite to /en/admin/*
  const localeMatch = path.match(LOCALE_ADMIN_REGEX);
  if (localeMatch) {
    const url = req.nextUrl.clone();
    url.pathname = localeMatch[1];
    return NextResponse.redirect(url);
  }

  if (PUBLIC_ADMIN_REGEX.test(path)) {
    const url = req.nextUrl.clone();
    url.pathname = "/en" + path;
    return NextResponse.rewrite(url);
  }

  // userId check only; email allowlist enforced inside the (authed) layout
  const session = await auth();
  if (!session.userId) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/sign-in";
    url.searchParams.set("redirect_url", req.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  const url = req.nextUrl.clone();
  url.pathname = "/en" + path;
  return NextResponse.rewrite(url);
});

// next-intl ships responses with `Cache-Control: private` and a `NEXT_LOCALE`
// Set-Cookie, which makes both Vercel Edge and Cloudflare bypass the cache.
// For 2xx public content pages the locale is already encoded in the URL, so
// the cookie is redundant — strip it and rewrite Cache-Control so the CDN can
// serve these pages. For 3xx redirects we MUST keep Set-Cookie because that
// is how next-intl persists a user's locale selection; stripping it sends
// users with a non-default Accept-Language back to their detected locale on
// every navigation. CDNs refuse to cache Set-Cookie responses anyway, so we
// just bypass cache for redirects.
function applyPublicCdnCache(res: NextResponse): NextResponse {
  if (res.status >= 200 && res.status < 300) {
    res.headers.delete("set-cookie");
    res.headers.set(
      "cache-control",
      "public, s-maxage=1800, stale-while-revalidate=86400",
    );
    res.headers.append("vary", "Accept");
  }
  return res;
}

export default function middleware(req: NextRequest, event: NextFetchEvent) {
  const path = req.nextUrl.pathname;
  // Redirect before intl routing, HTML, fragment capture or analytics. HTTP
  // Location deliberately has no hash: browsers inherit the original fragment.
  // Unlike next.config redirects, this response keeps explicit privacy/cache
  // headers, and a temporary 307 permits immediate production rollback.
  const legacyTry = path.match(new RegExp(`^/(?:(${LOCALE_ALT})/)?try/?$`));
  if (trySiteUrl && legacyTry) {
    const target = new URL(tryPathFor(legacyTry[1] || "en"), trySiteUrl);
    target.search = req.nextUrl.search;
    const response = NextResponse.redirect(target, 307);
    response.headers.set("cache-control", "no-store");
    response.headers.set("referrer-policy", "no-referrer");
    return response;
  }
  // An untranslated article should lead to its language-availability hub,
  // before streaming can turn notFound() into a misleading 200 response.
  const article = path.match(
    new RegExp(`^/(${LOCALE_ALT})/(blog|compare|use-cases)/[^/]+/?$`),
  );
  if (article && !isArticleLocale(article[1])) {
    const target = req.nextUrl.clone();
    target.pathname = `/${article[1]}/${article[2]}`;
    return NextResponse.redirect(target, 307);
  }
  if (isAdminRoute(path)) {
    return adminMiddleware(req, event);
  }
  // Token-authenticated API routes (e.g. /api/v1/*) and internal agent-markdown
  // handlers have no `[locale]` segment and must bypass intl rewriting.
  if (
    path.startsWith("/api/") ||
    path === "/agent-markdown" ||
    path.startsWith("/agent-markdown/")
  ) {
    return NextResponse.next();
  }
  if (
    (req.method === "GET" || req.method === "HEAD") &&
    acceptsMarkdown(req.headers.get("accept"))
  ) {
    const url = req.nextUrl.clone();
    url.pathname = `/agent-markdown${path === "/" ? "" : path}`;
    return applyPublicCdnCache(NextResponse.rewrite(url));
  }
  const res = intlMiddleware(req);
  if (req.method === "GET" || req.method === "HEAD") {
    // /en canonicalizes to /. next-intl can omit the cookie when the header
    // matches English, even if the browser exposes a different language list.
    if (path === `/${routing.defaultLocale}` && res.status === 307) {
      res.cookies.set("NEXT_LOCALE", routing.defaultLocale, {
        path: "/",
        sameSite: "lax",
      });
      res.headers.set("cache-control", "private, no-store");
    }
    return applyPublicCdnCache(res);
  }
  return res;
}

export const config = {
  matcher: [
    // Pages: run intl middleware everywhere except Next internals, the docs
    // proxy, files with extensions, ALL API routes (API routes don't need
    // locale routing), internal `agent-markdown` routes, and the root
    // `apple-icon` metadata route, which intl rewriting would turn into a 404.
    "/((?!api|_next|_vercel|docs|apple-icon|agent-markdown|.*\\..*).*)",
    // Version paths contain dots and still need locale routing and Markdown negotiation.
    // Match non-default locales explicitly so default-locale rewrites to `/en/changelog/...`
    // are not re-matched by middleware under `next start -H 127.0.0.1`.
    "/changelog/:version",
    "/:locale(zh|ru|es|fr|de|pt-BR|ja|ko|ar|hi|zh-TW)/changelog/:version",
    "/changelog/android/:version",
    "/:locale(zh|ru|es|fr|de|pt-BR|ja|ko|ar|hi|zh-TW)/changelog/android/:version",
    "/changelog/ios/:version",
    "/:locale(zh|ru|es|fr|de|pt-BR|ja|ko|ar|hi|zh-TW)/changelog/ios/:version",
    // Only admin APIs need Clerk auth in middleware. Other API routes
    // (v1, cron, sponsor-avatar, sponsor-invite) authenticate inside their
    // own handlers, so skip the middleware invocation entirely for them.
    "/api/admin/:path*",
  ],
};
