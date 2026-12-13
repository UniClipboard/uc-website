import { createHmac, timingSafeEqual } from "node:crypto";

import { z } from "zod";

import { syncLatestRelease } from "@/lib/changelog-sync";

export const runtime = "nodejs";

const stableRelease = z.object({
  repository: z.object({ id: z.literal(948019708) }), // UniClipboard/UniClipboard
  action: z.enum(["published", "released"]),
  release: z.object({
    draft: z.literal(false),
    prerelease: z.literal(false),
    tag_name: z
      .string()
      .regex(/^(desktop|android|ios)\/v\d+\.\d+\.\d+-build\.[1-9]\d*$/),
  }),
});

export async function POST(request: Request) {
  const secret = process.env.GITHUB_RELEASE_WEBHOOK_SECRET;
  if (!secret) return new Response(null, { status: 503 });
  const signature = request.headers.get("x-hub-signature-256") ?? "";
  if (!/^sha256=[a-f0-9]{64}$/.test(signature))
    return new Response(null, { status: 401 });

  const body = Buffer.from(await request.arrayBuffer());
  const digest = createHmac("sha256", secret).update(body).digest();
  if (!timingSafeEqual(digest, Buffer.from(signature.slice(7), "hex")))
    return new Response(null, { status: 401 });

  if (request.headers.get("x-github-event") !== "release")
    return new Response(null, { status: 204 });
  let payload: unknown;
  try {
    payload = JSON.parse(body.toString("utf8"));
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!stableRelease.safeParse(payload).success)
    return new Response(null, { status: 204 });

  // The event only triggers a refresh. FlareRelease selects the public builds.
  const result = await syncLatestRelease();
  return Response.json(
    { status: result.status },
    { status: result.status === "skipped" ? 502 : 200 },
  );
}
