// Run inside the disposable website container. Only the fixture feeds are used.
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { createServer } from "node:http";

const endpoint = "http://127.0.0.1:3000/api/webhooks/github-release";
const feed = "http://127.0.0.1:3389";
assert.equal(process.env.FLARERELEASE_FEED_ORIGIN, feed);
assert.equal(process.env.GITHUB_RELEASE_WEBHOOK_SECRET, "release-fixture-only");
let reads = 0;
let unavailable = false;
const server = createServer((req, res) => {
  reads++;
  const product = req.url.split("/")[2];
  if (unavailable || product === "ios") {
    res.writeHead(unavailable ? 503 : 404).end();
    return;
  }
  res.setHeader("Content-Type", "application/json");
  res.end(
    JSON.stringify({
      product,
      version: "99.8.7",
      buildNumber: "1",
      channel: "stable",
      pub_date: "2026-12-13T00:00:00Z",
      notes:
        product === "desktop"
          ? "Webhook fixture"
          : { en: "Fixture", zh: "示例" },
      artifacts: [],
    }),
  );
});
await new Promise((resolve) => server.listen(3389, "127.0.0.1", resolve));
const release = {
  draft: false,
  prerelease: false,
  tag_name: "desktop/v99.8.7-build.1",
};
async function send(
  payload,
  event = "release",
  secret = "release-fixture-only",
) {
  const body = JSON.stringify({
    repository: { id: 948019708 },
    action: "released",
    release,
    ...payload,
  });
  const signature = createHmac("sha256", secret).update(body).digest("hex");
  return fetch(endpoint, {
    method: "POST",
    body,
    headers: {
      "content-type": "application/json",
      "x-github-event": event,
      "x-hub-signature-256": "sha256=" + signature,
    },
  });
}
try {
  assert.equal((await send({}, "release", "wrong")).status, 401);
  assert.equal((await send({}, "ping")).status, 204);
  for (const payload of [
    { repository: { id: 1 } },
    { action: "deleted" },
    { release: { ...release, draft: true } },
    { release: { ...release, prerelease: true } },
    { release: { ...release, tag_name: "cli/v99.8.7-build.1" } },
  ])
    assert.equal((await send(payload)).status, 204);
  assert.equal(reads, 0);
  const first = await send({});
  assert.equal(first.status, 200);
  assert.equal((await first.json()).status, "inserted");
  assert.equal(
    (await (await send({ action: "published" })).json()).status,
    "unchanged",
  );
  unavailable = true;
  assert.equal((await send({})).status, 502);
  console.log(
    "PASS: release webhook signature, filters, stable sync, redelivery and feed failure",
  );
} finally {
  server.close();
}
